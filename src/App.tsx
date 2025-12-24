import { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Menu from './components/Menu';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import Orders from './components/Orders';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'veg' | 'non-veg' | 'chinese';
  image_url: string;
  available: boolean;
}

interface CartItem {
  id: string;
  menu_item_id: string;
  quantity: number;
  menu_item: {
    id: string;
    name: string;
    price: number;
    image_url: string;
  };
}

function App() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<'home' | 'menu' | 'orders'>('home');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCartItems();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const fetchCartItems = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        menu_item_id,
        quantity,
        menu_item:menu_items (
          id,
          name,
          price,
          image_url
        )
      `)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error fetching cart:', error);
    } else {
      setCartItems(data as unknown as CartItem[]);
    }
  };

  const handleAddToCart = async (item: MenuItem) => {
    if (!user) return;

    const existingCartItem = cartItems.find(
      cartItem => cartItem.menu_item_id === item.id
    );

    if (existingCartItem) {
      await handleUpdateQuantity(existingCartItem.id, existingCartItem.quantity + 1);
    } else {
      const { error } = await supabase
        .from('cart_items')
        .insert({
          user_id: user.id,
          menu_item_id: item.id,
          quantity: 1,
        });

      if (error) {
        console.error('Error adding to cart:', error);
      } else {
        await fetchCartItems();
      }
    }
  };

  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', cartItemId);

    if (error) {
      console.error('Error updating quantity:', error);
    } else {
      await fetchCartItems();
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId);

    if (error) {
      console.error('Error removing item:', error);
    } else {
      await fetchCartItems();
    }
  };

  const handleCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handlePlaceOrder = async (
    deliveryOption: 'zomato' | 'swiggy' | 'in-house',
    orderType: 'regular' | 'bulk' | 'event',
    specialInstructions: string
  ) => {
    if (!user || cartItems.length === 0) return;

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.menu_item.price * item.quantity,
      0
    );
    const tax = subtotal * 0.05;
    const deliveryFee = deliveryOption === 'in-house' ? 0 : deliveryOption === 'zomato' ? 30 : 25;
    const total = subtotal + tax + deliveryFee;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: total,
        delivery_option: deliveryOption,
        status: 'pending',
        order_type: orderType,
        special_instructions: specialInstructions,
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      throw orderError;
    }

    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      menu_item_id: item.menu_item_id,
      menu_item_name: item.menu_item.name,
      quantity: item.quantity,
      price_at_time: item.menu_item.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      throw itemsError;
    }

    const { error: clearCartError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);

    if (clearCartError) {
      console.error('Error clearing cart:', clearCartError);
    }

    await fetchCartItems();
    setCheckoutOpen(false);
    setCurrentView('orders');
  };

  const handleViewChange = (view: 'home' | 'menu' | 'orders') => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        cartItemsCount={cartItems.length}
        onCartClick={() => setCartOpen(true)}
        onOrdersClick={() => handleViewChange('orders')}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      {currentView === 'home' && (
        <>
          <Hero onExploreMenu={() => handleViewChange('menu')} />
        </>
      )}

      {currentView === 'menu' && (
        <Menu onAddToCart={handleAddToCart} />
      )}

      {currentView === 'orders' && <Orders />}

      <Cart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      <Checkout
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cartItems}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}

export default App;
