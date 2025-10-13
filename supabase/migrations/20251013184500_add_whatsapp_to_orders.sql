-- Add whatsapp_number column to orders table
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;