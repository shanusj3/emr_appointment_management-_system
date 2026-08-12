import { Patient, IPatient } from './patient.model';
import { BadRequestError, NotFoundError } from '../../common/errors';
import type { CreatePatientDTO, UpdatePatientDTO } from './patient.validation';

export class PatientService {
  /** Search patients by name, mobile, or MRN */
  public async search(opts: {
    q?: string;
    mobile?: string;
    mrn?: string;
    page: number;
    limit: number;
  }) {
    const { q, mobile, mrn, page, limit } = opts;
    const query: Record<string, unknown> = { isActive: true };

    if (mrn) {
      query.mrn = { $regex: mrn, $options: 'i' };
    } else if (mobile) {
      query.mobile = { $regex: mobile.replace(/\D/g, ''), $options: 'i' };
    } else if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { mrn: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ];
    }

    const totalItems = await Patient.countDocuments(query);
    const items = await Patient.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return { items, totalItems, page, limit };
  }

  public async getById(id: string) {
    const patient = await Patient.findById(id);
    if (!patient) throw new NotFoundError('Patient not found');
    return patient;
  }

  public async getByMrn(mrn: string) {
    const patient = await Patient.findOne({ mrn: mrn.toUpperCase() });
    if (!patient) throw new NotFoundError('Patient not found');
    return patient;
  }

  public async create(dto: CreatePatientDTO): Promise<IPatient> {
    // Check for duplicate mobile within active patients
    const existing = await Patient.findOne({ mobile: dto.mobile, isActive: true });
    if (existing) {
      throw new BadRequestError(
        `A patient with mobile ${dto.mobile} already exists (MRN: ${existing.mrn})`
      );
    }

    const patientData: any = { ...dto };
    if (dto.dateOfBirth) {
      patientData.dateOfBirth = new Date(dto.dateOfBirth);
    }
    if (dto.email === '') delete patientData.email;

    return Patient.create(patientData);
  }

  public async update(id: string, dto: UpdatePatientDTO) {
    const patient = await Patient.findById(id);
    if (!patient) throw new NotFoundError('Patient not found');

    if (dto.mobile && dto.mobile !== patient.mobile) {
      const duplicate = await Patient.findOne({ mobile: dto.mobile, _id: { $ne: id } });
      if (duplicate) throw new BadRequestError('Another patient with this mobile already exists');
    }

    const updates: any = { ...dto };
    if (dto.dateOfBirth) updates.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.email === '') delete updates.email;

    const updated = await Patient.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
    return updated;
  }

  public async deactivate(id: string) {
    const patient = await Patient.findById(id);
    if (!patient) throw new NotFoundError('Patient not found');
    patient.isActive = false;
    await patient.save();
    return patient;
  }
}
