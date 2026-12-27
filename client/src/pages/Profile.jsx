import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Box,
  Typography,
  CardContent,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Avatar,
  Divider,
  MenuItem,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { Person, Save, Edit } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import SoftCard from "../components/SoftCard";
import FeedbackToast from "../components/FeedbackToast";
import PageLoader from "../components/PageLoader";
import { clearCampusOverview } from "../campusCache";

export default function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const [profileData, setProfileData] = useState({
    full_name: "",
    email: "",
    age: "",
    height: "",
    weight: "",
    fitness_goals: "",
    department: "",
    buddy_email: "",
    late_night_mode: true,
  });
  const [savedProfile, setSavedProfile] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get("/profile");
      if (response.data.success) {
        const { full_name, email, age, height, weight, fitness_goals, department, buddy_email, late_night_mode } = response.data.profile;
        const nextProfile = {
          full_name: full_name || "",
          email: email || "",
          age: age || "",
          height: height || "",
          weight: weight || "",
          fitness_goals: fitness_goals || "",
          department: department || "",
          buddy_email: buddy_email || "",
          late_night_mode: late_night_mode !== false,
        };
        setProfileData(nextProfile);
        setSavedProfile(nextProfile);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      setError("Failed to load profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const response = await api.post("/profile", {
        age: profileData.age,
        height: profileData.height,
        weight: profileData.weight,
        fitness_goals: profileData.fitness_goals,
        department: profileData.department,
        buddy_email: profileData.buddy_email,
        late_night_mode: profileData.late_night_mode,
      });
      if (response.data.success) {
        const { full_name, email, age, height, weight, fitness_goals, department, buddy_email, late_night_mode } = response.data.profile;
        const nextProfile = {
          full_name: full_name || "",
          email: email || "",
          age: age || "",
          height: height || "",
          weight: weight || "",
          fitness_goals: fitness_goals || "",
          department: department || "",
          buddy_email: buddy_email || "",
          late_night_mode: late_night_mode !== false,
        };
        setProfileData(nextProfile);
        setSavedProfile(nextProfile);
        setEditing(false);
        clearCampusOverview();
        setToast({ open: true, message: "Profile saved.", severity: "success" });
      }
    } catch (err) {
      setToast({ open: true, message: "Could not save profile. Please try again.", severity: "error" });
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  if (loading) {
    return <PageLoader />;
  }

  if (error) {
    return <Typography color="error" sx={{ p: 3 }}>{error}</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto" }}>
      <PageHeader
        title="Profile"
        subtitle="Keep your wellness details, buddy, and late-night mode up to date."
        icon={<Person />}
      />

      <SoftCard>
        <CardContent sx={{ p: 4 }}>
          {/* Header section */}
          <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: "primary.main", mr: 3 }}>
              <Person sx={{ fontSize: 50 }} />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight="bold">
                {profileData.full_name}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {profileData.email}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ mb: 4 }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Typography variant="h6">Wellness Metrics</Typography>
            {!editing && (
              <Button startIcon={<Edit />} variant="outlined" onClick={() => setEditing(true)}>
                Edit Profile
              </Button>
            )}
          </Box>

          <Box component="form" onSubmit={handleSave}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Age"
                  name="age"
                  type="number"
                  value={profileData.age}
                  onChange={handleChange}
                  disabled={!editing}
                  InputProps={{ inputProps: { min: 0 } }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Height (cm)"
                  name="height"
                  type="number"
                  value={profileData.height}
                  onChange={handleChange}
                  disabled={!editing}
                  InputProps={{ inputProps: { min: 0, step: "0.1" } }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Weight (kg)"
                  name="weight"
                  type="number"
                  value={profileData.weight}
                  onChange={handleChange}
                  disabled={!editing}
                  InputProps={{ inputProps: { min: 0, step: "0.1" } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Fitness Goals"
                  name="fitness_goals"
                  multiline
                  rows={4}
                  value={profileData.fitness_goals}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="E.g., Drink more water, improve sleep quality, exercise 3 times a week..."
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Department"
                  name="department"
                  value={profileData.department}
                  onChange={handleChange}
                  disabled={!editing}
                >
                  {["CSE", "ISE", "ECE", "EEE", "ME", "CIVIL", "AIML"].map((dept) => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Trusted buddy email"
                  name="buddy_email"
                  value={profileData.buddy_email}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="friend@college.edu"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(profileData.late_night_mode)}
                      onChange={(e) => setProfileData({ ...profileData, late_night_mode: e.target.checked })}
                      disabled={!editing}
                    />
                  }
                  label="Enable late-night hostel mode after 11 PM"
                />
              </Grid>
            </Grid>

            {editing && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4, gap: 2 }}>
                <Button
                  variant="text"
                  onClick={() => {
                    if (savedProfile) setProfileData(savedProfile);
                    setEditing(false);
                  }}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="contained" color="primary" disabled={saving} startIcon={saving ? <CircularProgress size={20} /> : <Save />}>
                  Save Changes
                </Button>
              </Box>
            )}
          </Box>
        </CardContent>
      </SoftCard>

      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast((previous) => ({ ...previous, open: false }))}
      />
    </Box>
  );
}