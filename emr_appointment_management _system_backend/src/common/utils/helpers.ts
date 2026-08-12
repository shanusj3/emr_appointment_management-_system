export const generateId = (prefix = 'id'): string => {
  const randomStr = Math.random().toString(36).substring(2, 9);
  const timestamp = Date.now().toString(36);
  return `${prefix}_${timestamp}${randomStr}`;
};

export const sanitizeObject = <T extends Record<string, any>>(obj: T, keysToRemove: string[]): Partial<T> => {
  const copy = { ...obj };
  for (const key of keysToRemove) {
    delete copy[key];
  }
  return copy;
};

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
