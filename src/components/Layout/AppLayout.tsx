'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EditIcon from '@mui/icons-material/Edit';
import TableChartIcon from '@mui/icons-material/TableChart';

const navItems = [
  { label: 'Forms', href: '/forms', icon: <DashboardIcon /> },
  { label: 'Create Form', href: '/forms/create', icon: <EditIcon /> },
  { label: 'Submissions', href: '/submissions', icon: <TableChartIcon /> },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'primary.main' }}>
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            href="/"
            sx={{
              flexGrow: 1,
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
            }}
          >
            Form Builder
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {navItems.map(({ label, href, icon }) => (
              <Button
                key={href}
                component={Link}
                href={href}
                startIcon={icon}
                sx={{
                  color: 'white',
                  ...(pathname === href || (href !== '/forms' && pathname.startsWith(href))
                    ? { bgcolor: 'rgba(255,255,255,0.2)' }
                    : {}),
                }}
              >
                {label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {children}
      </Container>
    </Box>
  );
}
