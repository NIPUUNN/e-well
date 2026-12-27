import { Box, Skeleton, Stack } from "@mui/material";

export function ListSkeleton({ rows = 4 }) {
  return (
    <Stack spacing={1.25} sx={{ py: 1 }}>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} variant="rounded" height={44} sx={{ borderRadius: 2 }} />
      ))}
    </Stack>
  );
}

export default function PageLoader() {
  return (
    <Box sx={{ py: 1 }}>
      <Skeleton variant="rounded" height={42} width="40%" sx={{ mb: 1.5, borderRadius: 2 }} />
      <Skeleton variant="text" width="55%" sx={{ mb: 3 }} />
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={160} sx={{ borderRadius: 4 }} />
        <Skeleton variant="rounded" height={120} sx={{ borderRadius: 4 }} />
        <Skeleton variant="rounded" height={120} sx={{ borderRadius: 4 }} />
      </Stack>
    </Box>
  );
}
