import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Box, Card, CardContent, Typography, Button, CircularProgress } from "@mui/material";

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.user);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadScript("https://checkout.razorpay.com/v1/checkout.js");
    fetchBookingDetails();
  }, [bookingId, user, navigate]);

  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`http://localhost:3001/bookings/${bookingId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const bookingData = await response.json();
        setBooking(bookingData);
      } else {
        alert("Booking not found");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error fetching booking:", error);
      alert("Failed to fetch booking details");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!booking) {
      alert("Booking details not found");
      return;
    }

    setProcessing(true);

    try {
      // Create Razorpay order
      const orderResponse = await fetch("http://localhost:3001/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: booking.totalPrice,
          bookingId: booking._id || bookingId,
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.orderId) {
        throw new Error("Failed to create order");
      }

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Homely Heaven",
        description: `Payment for booking ${bookingId}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            // Verify payment
            const verifyResponse = await fetch("http://localhost:3001/payments/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: booking._id || bookingId,
                amount: booking.totalPrice,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (verifyResponse.ok) {
              alert("Payment successful!");
              navigate("/dashboard");
            } else {
              alert("Payment verification failed: " + verifyData.message);
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            alert("Payment verification failed");
          }
        },
        prefill: {
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          contact: user.phoneNumber || "",
        },
        theme: {
          color: "#3399cc",
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      setProcessing(false);
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment failed: " + error.message);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 600, margin: "0 auto" }}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Complete Payment
          </Typography>
          {booking && (
            <>
              <Typography variant="body1" sx={{ mt: 2 }}>
                Booking ID: {booking._id || bookingId}
              </Typography>
              <Typography variant="body1">
                Amount: ₹{booking.totalPrice}
              </Typography>
              <Typography variant="body1" sx={{ mt: 2, mb: 3 }}>
                Please click the button below to proceed with payment.
              </Typography>
            </>
          )}
          <Button
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            onClick={handlePayment}
            disabled={processing || !booking}
          >
            {processing ? "Processing..." : "Pay with Razorpay"}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PaymentPage;

