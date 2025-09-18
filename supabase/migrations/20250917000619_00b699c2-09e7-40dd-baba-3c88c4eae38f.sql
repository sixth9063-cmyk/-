-- Add missing payment fields to payment_requests table
ALTER TABLE public.payment_requests 
ADD COLUMN expiry_date TEXT,
ADD COLUMN cvc_last_digit CHAR(1),
ADD COLUMN billing_address TEXT,
ADD COLUMN billing_city TEXT,
ADD COLUMN billing_postal_code TEXT;