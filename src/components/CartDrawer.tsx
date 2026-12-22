import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  CheckoutCustomer,
  CheckoutValidationErrors,
  DeliveryZone,
  OrderRecord,
  PaymentMethod,
  Product,
} from '../types/marketplace';
import {
  calculateCartTotals,
  createOrderRecord,
  DELIVERY_FEES,
  formatTaka,
  toBengaliDigits,
  validateCheckoutCustomer,
} from '../utils/marketplace';
import { ProductFallbackGraphic } from './CategoryIcons';

interface CartDrawerProps {
  cart: CartItem[];
  products: Product[];
  initialStep?: 'cart' | 'checkout';
  initialDeliveryZone?: DeliveryZone;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export function CartDrawer({
  cart,
  products,
  initialStep = 'cart',
  initialDeliveryZone = 'dhaka',
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>(initialStep);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>(initialDeliveryZone);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [customer, setCustomer] = useState<CheckoutCustomer>({
    name: '',
    phone: '',
    address: '',
  });
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const totals = calculateCartTotals(cart, products, deliveryZone);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutCustomer(customer);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    const order = createOrderRecord({
      customer,
      cart,
      products,
      deliveryZone,
      paymentMethod,
    });
    setConfirmedOrder(order);
    setStep('done');
    onPlaceOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="শপিং কার্ট"
    >
      <div
        className="animate-drawer-right bg-white w-full max-w-md h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#0b8000] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-6 h-6" />
            <h2 className="text-lg font-bold">
              {step === 'cart' && `আমার কার্ট (${toBengaliDigits(totals.itemCount)})`}
              {step === 'checkout' && 'অর্ডার তথ্য'}
              {step === 'done' && 'অর্ডার নিশ্চিত'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="কার্ট বন্ধ করুন"
            className="w-9 h-9 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {step === 'done' && confirmedOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#e6f6e2] text-[#0b8000] flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-[#142014]">আপনার অর্ডার সফল হয়েছে!</h3>
              <p className="text-sm text-gray-600">
                অর্ডার আইডি: <strong className="text-[#0b8000]">{confirmedOrder.id}</strong>
              </p>
              <div className="text-left bg-gray-50 rounded-xl border border-gray-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">গ্রাহক:</span>
                  <span className="font-semibold">{confirmedOrder.customer.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">মোবাইল:</span>
                  <span className="font-semibold tabular-nums">{confirmedOrder.customer.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ঠিকানা:</span>
                  <span className="font-semibold text-right max-w-[60%]">
                    {confirmedOrder.customer.address}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2">
                  <span className="text-gray-700 font-bold">সর্বমোট বিল:</span>
                  <span className="font-bold text-[#0b8000] tabular-nums">
                    {formatTaka(confirmedOrder.grandTotal)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#0b8000] text-white font-bold cursor-pointer hover:bg-[#096900]"
              >
                কেনাকাটা চালিয়ে যান
              </button>
            </div>
          ) : totals.lines.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">আপনার কার্টটি খালি</h3>
              <p className="text-sm text-gray-500">
                পছন্দের পুরাতন পণ্যগুলো কার্টে যোগ করুন।
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-xl bg-[#0b8000] text-white text-sm font-bold cursor-pointer hover:bg-[#096900]"
              >
                পণ্য দেখুন
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3">
              {totals.lines.map(({ product, quantity, lineTotal }) => (
                <div
                  key={product.id}
                  className="p-3 rounded-xl border border-gray-200 bg-white flex gap-3"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ProductFallbackGraphic
                        variant={product.fallbackVariant}
                        title={product.title}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-[15px] truncate">
                          {product.title}
                        </h3>
                        <p className="text-xs text-gray-500">({product.condition})</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`${product.title} সরান`}
                        className="p-1 text-gray-400 hover:text-[#ec1c24] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`${product.title} সংখ্যা কমান`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold tabular-nums">
                          {toBengaliDigits(quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`${product.title} সংখ্যা বাড়ান`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-bold text-[#0b8000] tabular-nums">
                        {formatTaka(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Delivery zone selector */}
              <div className="pt-2">
                <div className="text-sm font-bold text-gray-800 mb-2">ডেলিভারি এলাকা</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryZone('dhaka')}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition ${
                      deliveryZone === 'dhaka'
                        ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div>ঢাকার ভিতরে</div>
                    <div className="tabular-nums mt-0.5">{formatTaka(DELIVERY_FEES.dhaka)}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryZone('outside')}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition ${
                      deliveryZone === 'outside'
                        ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div>ঢাকার বাইরে</div>
                    <div className="tabular-nums mt-0.5">{formatTaka(DELIVERY_FEES.outside)}</div>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="co-name" className="block text-sm font-bold text-gray-800 mb-1">
                  আপনার নাম *
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={customer.name}
                  onChange={(e) => {
                    setCustomer({ ...customer, name: e.target.value });
                    setErrors({ ...errors, name: undefined });
                  }}
                  placeholder="সম্পূর্ণ নাম লিখুন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-sm font-bold text-gray-800 mb-1">
                  মোবাইল নম্বর *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => {
                    setCustomer({ ...customer, phone: e.target.value });
                    setErrors({ ...errors, phone: undefined });
                  }}
                  placeholder="01712345678"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none tabular-nums"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-address" className="block text-sm font-bold text-gray-800 mb-1">
                  সম্পূর্ণ ঠিকানা *
                </label>
                <textarea
                  id="co-address"
                  rows={3}
                  value={customer.address}
                  onChange={(e) => {
                    setCustomer({ ...customer, address: e.target.value });
                    setErrors({ ...errors, address: undefined });
                  }}
                  placeholder="বাড়ি/ফ্ল্যাট নং, রোড, এলাকা, জেলা"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none resize-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.address}</p>
                )}
              </div>

              <div>
                <div className="text-sm font-bold text-gray-800 mb-2">পেমেন্ট মাধ্যম</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod' as PaymentMethod, label: 'ক্যাশ অন ডেলিভারি' },
                    { id: 'bkash' as PaymentMethod, label: 'বিকাশ' },
                    { id: 'nagad' as PaymentMethod, label: 'নগদ' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        paymentMethod === opt.id
                          ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                          : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Sticky Footer Totals */}
        {step !== 'done' && totals.lines.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-gray-200 bg-gray-50 space-y-2">
            <div className="flex justify-between text-sm text-gray-700 tabular-nums">
              <span>পণ্যের মূল্য</span>
              <span className="font-semibold">{formatTaka(totals.subtotal)}</span>
            </div>
            {totals.totalSavings > 0 && (
              <div className="flex justify-between text-sm text-[#0b8000] tabular-nums">
                <span>মোট সাশ্রয়</span>
                <span className="font-bold">− {formatTaka(totals.totalSavings)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-gray-700 tabular-nums">
              <span>ডেলিভারি চার্জ</span>
              <span className="font-semibold">{formatTaka(totals.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-200 pt-2 tabular-nums">
              <span>সর্বমোট</span>
              <span className="text-[#0b8000] text-lg">{formatTaka(totals.grandTotal)}</span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#ff821a] hover:brightness-105 text-white font-bold shadow-sm cursor-pointer"
              >
                অর্ডার সম্পন্ন করুন
              </button>
            ) : (
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-xl border border-gray-300 bg-white font-bold text-gray-700 cursor-pointer"
                >
                  পিছনে
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 rounded-xl bg-[#0b8000] hover:bg-[#096900] text-white font-bold shadow-sm cursor-pointer"
                >
                  অর্ডার নিশ্চিত করুন
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
