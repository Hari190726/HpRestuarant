/*
  # HP Restaurant Database Schema

  ## Overview
  Complete database schema for HP Restaurant web application with menu management,
  cart functionality, orders, and order history.

  ## New Tables

  ### 1. menu_items
  - `id` (uuid, primary key) - Unique identifier for each dish
  - `name` (text) - Name of the dish
  - `description` (text) - Description of the dish
  - `price` (decimal) - Price of the dish
  - `category` (text) - Category: 'veg', 'non-veg', or 'chinese'
  - `image_url` (text) - URL to dish image
  - `available` (boolean) - Whether dish is currently available
  - `created_at` (timestamptz) - When dish was added

  ### 2. cart_items
  - `id` (uuid, primary key) - Unique identifier for cart item
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `menu_item_id` (uuid, foreign key) - Reference to menu_items
  - `quantity` (integer) - Quantity of item in cart
  - `created_at` (timestamptz) - When item was added to cart

  ### 3. orders
  - `id` (uuid, primary key) - Unique identifier for order
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `total_amount` (decimal) - Total order amount
  - `delivery_option` (text) - 'zomato', 'swiggy', or 'in-house'
  - `status` (text) - Order status: 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
  - `order_type` (text) - 'regular', 'bulk', or 'event'
  - `special_instructions` (text) - Special requests or notes
  - `created_at` (timestamptz) - When order was placed
  - `updated_at` (timestamptz) - When order was last updated

  ### 4. order_items
  - `id` (uuid, primary key) - Unique identifier for order item
  - `order_id` (uuid, foreign key) - Reference to orders
  - `menu_item_id` (uuid, foreign key) - Reference to menu_items
  - `menu_item_name` (text) - Snapshot of item name at order time
  - `quantity` (integer) - Quantity ordered
  - `price_at_time` (decimal) - Price at time of order
  - `created_at` (timestamptz) - When order item was created

  ## Security
  - Enable RLS on all tables
  - Users can only view and manage their own cart items
  - Users can only view their own orders
  - Menu items are publicly readable
  - Only authenticated users can place orders
*/

-- Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  category text NOT NULL CHECK (category IN ('veg', 'non-veg', 'chinese')),
  image_url text NOT NULL,
  available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, menu_item_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount decimal(10,2) NOT NULL CHECK (total_amount >= 0),
  delivery_option text NOT NULL CHECK (delivery_option IN ('zomato', 'swiggy', 'in-house')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  order_type text NOT NULL DEFAULT 'regular' CHECK (order_type IN ('regular', 'bulk', 'event')),
  special_instructions text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL REFERENCES menu_items(id),
  menu_item_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  price_at_time decimal(10,2) NOT NULL CHECK (price_at_time >= 0),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for menu_items (public read access)
CREATE POLICY "Anyone can view available menu items"
  ON menu_items FOR SELECT
  TO authenticated, anon
  USING (available = true);

-- RLS Policies for cart_items
CREATE POLICY "Users can view own cart items"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for order_items
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert order items for own orders"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
