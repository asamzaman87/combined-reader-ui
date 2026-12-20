import { Box, Chip } from "@mui/material";
import { FEATURE_TAGS } from "@/data/social-proof";

export function FeatureTagRow() {
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        justifyContent: "center",
      }}
    >
      {FEATURE_TAGS.map((tag) => (
        <Chip
          key={tag}
          label={tag}
          size="small"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ))}
    </Box>
  );
}
