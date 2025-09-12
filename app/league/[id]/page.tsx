"use client";
import AuthGuard from "@/components/AuthGuard";
import { useParams } from "next/navigation";
import { Container, Typography, List, ListItem, ListItemText, Card, CardContent } from "@mui/material";
import { useFetch } from "@/lib/useFetch";

type LeagueDetail = {
  id: string;
  name: string;
  commissioner?: string;
  members?: string[];
};

export default function LeaguePage() {
  const { id } = useParams<{ id: string }>();

  const { data: league } = useFetch<LeagueDetail>("leagues", `/leagues/${id}`);

  return (
    <AuthGuard>
      <Container sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          {league?.name ?? `League ${id}`}
        </Typography>

        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Members
            </Typography>
            <List>
              {(league?.members ?? []).map((memberId) => (
                <ListItem key={memberId}>
                  <ListItemText
                    primary={memberId} // replace with username once backend supports it
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Container>
    </AuthGuard>
  );
}
