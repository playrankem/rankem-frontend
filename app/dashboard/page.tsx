"use client";
import AuthGuard from "@/components/AuthGuard";
import { useFetch } from "@/lib/useFetch";
import { api } from "@/lib/api";
import {
  Button, Card, CardContent, Chip, Container, List, ListItem, ListItemText,
  Stack, Typography, Dialog, DialogTitle, DialogContent, DialogActions, TextField
} from "@mui/material";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Profile, Notification } from "@/lib/types";
import type { AxiosError } from "axios";

type League = {
  id: string;
  name: string;
  commissioner: string;
  members: string[];
};

export default function Dashboard() {
  const router = useRouter();

  const { data: profile } = useFetch<Profile>("accounts", "/accounts/account/profile");
  const { data: notifData, mutate: refetchNotifs } =
    useFetch<{ notifications: Notification[] }>("notifications", "/notifications");
  const notifications = notifData?.notifications ?? [];

  const { data, mutate: refetchLeagues } =
    useFetch<{ leagues: League[] }>("leagues", "/leagues");
  const leagues = data?.leagues ?? [];


  // Create League modal state
  const [open, setOpen] = useState(false);
  const [leagueName, setLeagueName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // create league
  const onCreateLeague = async () => {
    if (!leagueName.trim()) { setError("Name is required"); return; }
    setSubmitting(true); setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      await api.leagues.post(
        "/leagues",
        { name: leagueName.trim() },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      );
      setOpen(false);
      setLeagueName("");
      await refetchLeagues();   // <<< refresh leagues
    } catch (e) {
      const err = e as AxiosError<{ error?: string; message?: string }>;
      setError(err.response?.data?.error ?? err.response?.data?.message ?? err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // accept invite
  const acceptInvite = async (id: string) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      await api.leagues.post(
        "/leagues/league/invite/accept",
        { notification_id: id },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      );
      await refetchNotifs();
      await refetchLeagues();   // <<< refresh leagues
    } catch (e) {
      const err = e as AxiosError<{ message?: string; error?: string }>;
      console.error(err.response?.data?.message ?? err.response?.data?.error ?? err.message);
    }
  };

  const deleteNotif = async (id: string) => {
    try {
      await api.notifications.delete(`/notifications/${id}`);
      await refetchNotifs();
    } catch (e: unknown) {
      const err = e as AxiosError<{ message?: string }>;
      console.error(err.response?.data?.message ?? err.message);
    }
  };

  return (
    <AuthGuard>
      <Container sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Welcome{profile?.username ? `, ${profile.username}` : ""}
        </Typography>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">My Leagues</Typography>
                  <Button variant="contained" onClick={() => setOpen(true)}>Create League</Button>
                </Stack>

                <List>
                  {leagues.map((l) => {
                    const memberCount = l.members?.length ?? 0;

                    return (
                      <ListItem
                        key={l.id}
                        component={Link}
                        href={`/league/${encodeURIComponent(l.id)}`}
                        sx={{ "&:hover": { bgcolor: "action.hover" } }}
                      >
                        <ListItemText
                          primary={
                            <Stack direction="row" spacing={1} alignItems="center">
                              <span>{l.name}</span>
                            </Stack>
                          }
                          secondary={`Members: ${memberCount}`}
                        />
                      </ListItem>
                    );
                  })}
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" mb={2}>Notifications</Typography>
                <List>
                  {notifications.map((n) => (
                    <ListItem key={n.id} disableGutters>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      width="100%"
                    >
                      <ListItemText primary={n.message} />

                      <Stack direction="row" spacing={1}>
                        {n.type === "INVITE" && (
                          <Button size="small" onClick={() => acceptInvite(n.id)}>
                            Accept
                          </Button>
                        )}
                        <Button size="small" color="inherit" onClick={() => deleteNotif(n.id)}>
                          Dismiss
                        </Button>
                      </Stack>
                    </Stack>
                  </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Create League Modal */}
        <Dialog open={open} onClose={() => !submitting && setOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Create League</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="League Name"
              fullWidth
              value={leagueName}
              onChange={(e) => setLeagueName(e.target.value)}
              disabled={submitting}
              onKeyDown={(e) => {
                if (e.key === "Enter") onCreateLeague();
              }}
            />
            {error && (
              <Typography variant="body2" color="error" mt={1}>
                {error}
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)} disabled={submitting}>Cancel</Button>
            <Button variant="contained" onClick={onCreateLeague} disabled={submitting}>
              {submitting ? "Creating..." : "Create"}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </AuthGuard>
  );
}
