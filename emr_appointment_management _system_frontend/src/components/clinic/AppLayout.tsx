import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";

const WIDTH = 248;

type Role = "admin" | "reception" | "doctor";

const NAV: Record<Role, { label: string; to: string; icon: ReactNode }[]> = {
  admin: [
    { label: "Dashboard", to: "/", icon: <DashboardOutlinedIcon fontSize="small" /> },
    { label: "Doctors", to: "/doctors", icon: <MedicalServicesOutlinedIcon fontSize="small" /> },
    { label: "Schedules", to: "/schedules", icon: <CalendarMonthOutlinedIcon fontSize="small" /> },
    { label: "Appointments", to: "/appointments", icon: <EventNoteOutlinedIcon fontSize="small" /> },
    { label: "Receptionists", to: "/receptionists", icon: <PeopleAltOutlinedIcon fontSize="small" /> },
    { label: "Audit Logs", to: "/audit", icon: <NotesOutlinedIcon fontSize="small" /> },
  ],
  reception: [
    { label: "Dashboard", to: "/reception", icon: <DashboardOutlinedIcon fontSize="small" /> },
    { label: "Appointments", to: "/reception/appointments", icon: <EventNoteOutlinedIcon fontSize="small" /> },
    { label: "Patients", to: "/reception/patients", icon: <PeopleAltOutlinedIcon fontSize="small" /> },
  ],
  doctor: [
    { label: "Dashboard", to: "/doctor", icon: <DashboardOutlinedIcon fontSize="small" /> },
    { label: "My Appointments", to: "/doctor/appointments", icon: <EventNoteOutlinedIcon fontSize="small" /> },
    { label: "Profile", to: "/doctor/profile", icon: <PersonOutlineIcon fontSize="small" /> },
  ],
};

const ROLE_META: Record<Role, { title: string }> = {
  admin: { title: "Super Admin" },
  reception: { title: "Receptionist" },
  doctor: { title: "Doctor" },
};


function useLiveDateTime() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return `${dateStr} · ${timeStr}`;
}

export function AppLayout({ role, title, children }: { role: Role; title: string; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [user, setUser] = useState<{ name: string; role: string; email: string } | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);
  const dateTimeStr = useLiveDateTime();

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate({ to: "/login" });
    } else {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {
        navigate({ to: "/login" });
      }
    }
  }, [navigate]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    setAnchorEl(null);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST", credentials: "include" });
    } catch (_) {
      // ignore errors
    }
    localStorage.removeItem("user");
    navigate({ to: "/login" });
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: WIDTH,
          flexShrink: 0,
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { width: WIDTH, borderRight: "1px solid", borderColor: "divider" },
        }}
      >
        <Toolbar sx={{ px: 2.5 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 30, height: 30, borderRadius: 1.5, bgcolor: "primary.main", display: "grid", placeItems: "center" }}>
              <MedicalServicesOutlinedIcon sx={{ fontSize: 18, color: "primary.contrastText" }} />
            </Box>
            <Typography sx={{ fontWeight: 700 }}>Clinicare</Typography>
          </Stack>
        </Toolbar>
        <Divider />
        <Box sx={{ px: 2, pt: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            {ROLE_META[role].title.toUpperCase()}
          </Typography>
        </Box>
        <List sx={{ px: 1.25, pt: 0.5 }}>
          {NAV[role].map((item) => {
            const selected = pathname === item.to;
            return (
              <ListItemButton
                key={item.to}
                component={Link}
                to={item.to}
                selected={selected}
                sx={{ borderRadius: 2, mb: 0.25, "&.Mui-selected": { bgcolor: "action.selected" } }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: selected ? "primary.main" : "text.secondary" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText slotProps={{ primary: { sx: { fontSize: 14 } } }} primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>

      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Box>
              <Typography variant="h6">{title}</Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {dateTimeStr}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <Stack
                direction="row"
                spacing={0.75}
                onClick={handleMenuOpen}
                sx={{
                  alignItems: "center",
                  cursor: "pointer",
                  px: 1,
                  py: 0.5,
                  borderRadius: 2,
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <Avatar sx={{ width: 34, height: 34, bgcolor: "secondary.main", fontSize: 14 }}>
                  {user?.name ? user.name.slice(0, 1).toUpperCase() : "?"}
                </Avatar>
                <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
                  <Typography variant="subtitle2">{user?.name || "Loading..."}</Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    {ROLE_META[role].title}
                  </Typography>
                </Box>
                <IconButton size="small" sx={{ ml: -0.5 }} tabIndex={-1}>
                  <KeyboardArrowDownRoundedIcon
                    fontSize="small"
                    sx={{
                      color: "text.secondary",
                      transform: menuOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.15s ease",
                    }}
                  />
                </IconButton>
              </Stack>

              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}
              >
                <Box sx={{ px: 2, py: 1.25 }}>
                  <Typography variant="subtitle2" noWrap>
                    {user?.name || "Loading..."}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }} noWrap component="div">
                    {user?.email || ""}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem
                  onClick={handleLogout}
                  sx={{ color: "error.main", "&:hover": { bgcolor: "error.lighter" } }}
                >
                  <ListItemIcon sx={{ color: "error.main", minWidth: 34 }}>
                    <LogoutOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Logout" />
                </MenuItem>
              </Menu>
            </Stack>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ p: { xs: 2, md: 3 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}