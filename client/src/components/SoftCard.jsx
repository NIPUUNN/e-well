import { Card } from "@mui/material";

export default function SoftCard({ children, sx, ...props }) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        ...sx,
      }}
      {...props}
    >
      {children}
    </Card>
  );
}
