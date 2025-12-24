import { useState } from 'react';
import { X, Truck, Users, Calendar } from 'lucide-react';

interface CartItem {
  id: string;
  menu_item_id: string;
  quantity: number;
  menu_item: {
    id: string;
    name: string;
    price: number;
  };
}

interface CheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onPlaceOrder: (
    deliveryOption: 'zomato' | 'swiggy' | 'in-house',
    orderType: 'regular' | 'bulk' | 'event',
    specialInstructions: string
  ) => Promise<void>;
}

export default function Checkout({ isOpen, onClose, cartItems, onPlaceOrder }: CheckoutProps) {
  const [deliveryOption, setDeliveryOption] = useState<'zomato' | 'swiggy' | 'in-house'>('in-house');
  const [orderType, setOrderType] = useState<'regular' | 'bulk' | 'event'>('regular');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.menu_item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.05;
  const deliveryFee = deliveryOption === 'in-house' ? 0 : deliveryOption === 'zomato' ? 30 : 25;
  const total = subtotal + tax + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onPlaceOrder(deliveryOption, orderType, specialInstructions);
      onClose();
    } catch (error) {
      console.error('Error placing order:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Checkout</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={28} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Delivery Option
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryOption('in-house')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  deliveryOption === 'in-house'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Truck className={`mx-auto mb-2 ${deliveryOption === 'in-house' ? 'text-orange-600' : 'text-gray-400'}`} size={24} />
                <div className="text-sm font-semibold">In-House</div>
                <div className="text-xs text-gray-500">Free Delivery</div>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryOption('zomato')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  deliveryOption === 'zomato'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`text-2xl font-bold mb-1 ${deliveryOption === 'zomato' ? 'text-orange-600' : 'text-gray-400'}`}>Z</div>
                <div className="text-sm font-semibold">Zomato</div>
                <div className="text-xs text-gray-500">₹30 fee</div>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryOption('swiggy')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  deliveryOption === 'swiggy'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`text-2xl font-bold mb-1 ${deliveryOption === 'swiggy' ? 'text-orange-600' : 'text-gray-400'}`}>S</div>
                <div className="text-sm font-semibold">Swiggy</div>
                <div className="text-xs text-gray-500">₹25 fee</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Order Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setOrderType('regular')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  orderType === 'regular'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Truck className={`mx-auto mb-2 ${orderType === 'regular' ? 'text-orange-600' : 'text-gray-400'}`} size={24} />
                <div className="text-sm font-semibold">Regular</div>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('bulk')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  orderType === 'bulk'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Users className={`mx-auto mb-2 ${orderType === 'bulk' ? 'text-orange-600' : 'text-gray-400'}`} size={24} />
                <div className="text-sm font-semibold">Bulk Order</div>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('event')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  orderType === 'event'
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Calendar className={`mx-auto mb-2 ${orderType === 'event' ? 'text-orange-600' : 'text-gray-400'}`} size={24} />
                <div className="text-sm font-semibold">Event</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Special Instructions (Optional)
            </label>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Add any special requests or dietary requirements..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-800 pt-2 border-t border-gray-300">
              <span>Total</span>
              <span className="text-orange-600">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
