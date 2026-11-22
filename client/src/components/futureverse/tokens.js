export const glass = {
  background: "linear-gradient(180deg, rgba(15, 23, 42, 0.82), rgba(8, 12, 28, 0.88))",
  border: "1px solid rgba(125, 211, 252, 0.28)",
  boxShadow: "0 16px 40px rgba(2, 6, 23, 0.35)",
  backdropFilter: "blur(16px)",
  borderRadius: 3,
};

export const labBackground = {
  background:
    "radial-gradient(900px 420px at 0% -10%, rgba(88, 28, 135, 0.45), transparent 55%), radial-gradient(700px 380px at 100% 0%, rgba(14, 165, 233, 0.22), transparent 50%), #050814",
  color: "#E2E8F0",
  borderRadius: { xs: 0, md: 3 },
  p: { xs: 2, md: 3 },
  minHeight: "calc(100vh - 120px)",
  minWidth: 0,
  maxWidth: "100%",
  overflowX: "hidden",
};

export function originLabel(source) {
  return source === "demo" ? "Sample" : "Recorded";
}
