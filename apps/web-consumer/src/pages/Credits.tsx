import { useEffect, useState } from 'react';
import { Container, Paper, Typography, List, ListItem, ListItemText, Divider, Box } from '@mui/material';
import { formatCents, type CreditTxDTO } from '@future-aistorage/shared';
import { api } from '../api.js';

export function Credits() {
  const [data, setData] = useState<{ balanceCents: number; transactions: CreditTxDTO[] } | null>(null);
  useEffect(() => {
    api<{ balanceCents: number; transactions: CreditTxDTO[] }>('/credits').then(setData);
  }, []);
  if (!data) return <Container sx={{ py: 4 }}>Loading\u2026</Container>;
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4, mb: 3 }}>
        <Typography variant="overline" color="text.secondary">Available credit</Typography>
        <Typography variant="h2" sx={{ color: 'primary.main', my: 1 }}>
          {formatCents(data.balanceCents)}
        </Typography>
        <Typography color="text.secondary">
          Earned when our system finds a better fit. Spend it on retrieval, redelivery, or your next booking.
        </Typography>
      </Paper>
      <Paper>
        <List>
          {data.transactions.map((t, i) => (
            <Box key={t.id}>
              <ListItem>
                <ListItemText
                  primary={
                    <span>
                      <strong style={{ color: t.kind === 'EARNED' ? '#0c7' : '#a35' }}>
                        {t.kind === 'EARNED' ? '+' : '\u2212'}
                        {formatCents(t.amountCents)}
                      </strong>{' '}
                      {t.reason}
                    </span>
                  }
                  secondary={`${new Date(t.createdAt).toLocaleString()}${t.expiresAt ? ` \u2014 expires ${new Date(t.expiresAt).toLocaleDateString()}` : ''}`}
                />
              </ListItem>
              {i < data.transactions.length - 1 && <Divider />}
            </Box>
          ))}
          {data.transactions.length === 0 && (
            <ListItem>
              <ListItemText primary="No credit transactions yet." />
            </ListItem>
          )}
        </List>
      </Paper>
    </Container>
  );
}
