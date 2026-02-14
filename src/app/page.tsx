import Link from 'next/link';
import { Box, Typography, Card, CardContent, CardActions, Button, Grid } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EditIcon from '@mui/icons-material/Edit';
import TableChartIcon from '@mui/icons-material/TableChart';

export default function HomePage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Form Builder
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Create dynamic forms, render them with validation, and manage submissions.
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <DashboardIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                Forms
              </Typography>
              <Typography variant="body2" color="text.secondary">
                List, edit, and manage your form definitions. Duplicate and version schemas.
              </Typography>
            </CardContent>
            <CardActions>
              <Button component={Link} href="/forms" size="small">
                Go to Forms
              </Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <EditIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                Create Form
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Design new forms with sections, multiple field types, validation, and conditions.
              </Typography>
            </CardContent>
            <CardActions>
              <Button component={Link} href="/forms/create" size="small">
                Create Form
              </Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <TableChartIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                Submissions
              </Typography>
              <Typography variant="body2" color="text.secondary">
                View and edit submitted data from forms. Form version compatibility is preserved.
              </Typography>
            </CardContent>
            <CardActions>
              <Button component={Link} href="/submissions" size="small">
                View Submissions
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
