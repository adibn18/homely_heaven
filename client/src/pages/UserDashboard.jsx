import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Button,
} from "@mui/material";
import {
  Person,
  BookOnline,
  Home,
  Favorite,
  Payment,
} from "@mui/icons-material";
import TripList from "./TripList";
import PropertyList from "./PropertyList";
import ReservationList from "./ReservationList";
import WishList from "./WishList";

const UserDashboard = () => {
  const { user, token } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    trips: 0,
    properties: 0,
    reservations: 0,
    wishlist: 0,
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchUserStats();
  }, [user, navigate]);

  const fetchUserStats = async () => {
    try {
      const [tripsRes, propertiesRes, reservationsRes, wishlistRes] =
        await Promise.all([
          fetch(`http://localhost:3001/bookings/${user._id}/trips`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`http://localhost:3001/users/${user._id}/properties`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`http://localhost:3001/users/${user._id}/reservations`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`http://localhost:3001/users/${user._id}/wishList`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

      const trips = await tripsRes.json();
      const properties = await propertiesRes.json();
      const reservations = await reservationsRes.json();
      const wishlist = user.wishList || [];

      setStats({
        trips: trips.length || 0,
        properties: properties.length || 0,
        reservations: reservations.length || 0,
        wishlist: wishlist.length || 0,
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.firstName} {user?.lastName}
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <BookOnline color="primary" />
              <Typography variant="h4">{stats.trips}</Typography>
              <Typography color="textSecondary">My Trips</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Home color="primary" />
              <Typography variant="h4">{stats.properties}</Typography>
              <Typography color="textSecondary">My Properties</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Payment color="primary" />
              <Typography variant="h4">{stats.reservations}</Typography>
              <Typography color="textSecondary">Reservations</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Favorite color="primary" />
              <Typography variant="h4">{stats.wishlist}</Typography>
              <Typography color="textSecondary">Wishlist</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="My Trips" icon={<BookOnline />} iconPosition="start" />
          <Tab label="My Properties" icon={<Home />} iconPosition="start" />
          <Tab
            label="Reservations"
            icon={<Payment />}
            iconPosition="start"
          />
          <Tab label="Wishlist" icon={<Favorite />} iconPosition="start" />
          <Tab label="Profile" icon={<Person />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box>
        {activeTab === 0 && <TripList />}
        {activeTab === 1 && <PropertyList />}
        {activeTab === 2 && <ReservationList />}
        {activeTab === 3 && <WishList />}
        {activeTab === 4 && (
          <Card>
            <CardContent>
              <Typography variant="h6">Profile Information</Typography>
              <Typography>Name: {user?.firstName} {user?.lastName}</Typography>
              <Typography>Email: {user?.email}</Typography>
              <Typography>
                Phone: {user?.phoneNumber || "Not provided"}
              </Typography>
              <Typography>
                Phone Verified: {user?.isPhoneVerified ? "Yes" : "No"}
              </Typography>
              <Typography>Role: {user?.role}</Typography>
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => navigate("/create-listing")}
              >
                Create New Listing
              </Button>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default UserDashboard;

