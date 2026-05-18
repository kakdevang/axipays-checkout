import { useState } from 'react';
import { luhnCheck } from '../utils/luhn';
import { generateHash } from '../utils/hash';
import Modal from './Modal';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'SGD', 'CAD', 'AUD'];
const COUNTRIES = ['United States', 'United Kingdom', 'India', 'Germany', 'France',
  'Canada', 'Australia', 'Singapore', 'UAE', 'Japan'];
const MONTHS = Array.from({length: 12}, (_, i) => String(i + 1).padStart(2, '0'));
const YEARS = Array.from({length: 12}, (_, i) => String(new Date().getFullYear() + i));

function formatCardDisplay(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function maskCardDisplay(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 6) return formatCardDisplay(digits);
  const first6 = digits.slice(0, 6);
  const last4 = digits.slice(-4);
  const masked = first6 + '●●●●●●' + last4;
  return masked.replace(/(.{4})/g, '$1 ').trim().slice(0, 22);
}

export default function CheckoutPage() {
  const [form, setForm] = useState({
    holderName: '', email: '', cardNumber: '', expMonth: '01', expYear: YEARS[0],
    cvv: '', amount: '', currency: 'USD', country: 'United States', address: '', phone: ''
  });
  const [rawCard, setRawCard] = useState('');
  const [cardFocused, setCardFocused] = useState(false);
  const [cvvVisible, setCvvVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [iframeUrl, setIframeUrl] = useState(null);
  const [iframeOpen, setIframeOpen] = useState(false);

  const handleCardChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    setRawCard(raw);
    setForm(f => ({ ...f, cardNumber: raw }));
  };

  const validate = () => {
    const e = {};
    if (!form.holderName.trim()) e.holderName = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (rawCard.length < 13 || rawCard.length > 16) e.cardNumber = 'Invalid card length';
    else if (!luhnCheck(rawCard)) e.cardNumber = 'Invalid card number (Luhn check failed)';
    if (!form.cvv.match(/^\d{3,4}$/)) e.cvv = 'CVV must be 3-4 digits';
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Valid amount required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const hash = await generateHash(rawCard, form.email);
      const payload = {
        holder_name: form.holderName,
        email: form.email,
        card_number: rawCard,
        expiry_month: form.expMonth,
        expiry_year: form.expYear,
        cvv: form.cvv,
        amount: Number(form.amount),
        currency: form.currency,
        country: form.country,
        address: form.address,
        phone: form.phone,
      };

      const res = await fetch('https://payment-assignment.onrender.com/initiate-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Hash': hash },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.redirection_url) {
        setIframeUrl(data.redirection_url);
        setIframeOpen(true);

        // Also open in new window (bonus)
        window.open(data.redirection_url, '_blank', 'noopener');

        // Poll or listen for final status
        const finalStatus = data.status || 'Pending';
        setTimeout(() => setModal(finalStatus), 3000);
      } else {
        setModal(data.status || 'Failed');
      }
    } catch (err) {
      console.error(err);
      setModal('Failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type, placeholder, extra = {}) => (
    <div className="field">
      <label>{label}</label>
      <input
        type={type} placeholder={placeholder}
        value={form[name]}
        onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
        className={errors[name] ? 'error' : ''}
        {...extra}
      />
      {errors[name] && <span className="err">{errors[name]}</span>}
    </div>
  );

  const cardDisplayValue = cardFocused
    ? formatCardDisplay(rawCard)
    : (rawCard.length > 6 ? maskCardDisplay(rawCard) : formatCardDisplay(rawCard));

  return (
    <div className="checkout-page">
      {modal && <Modal status={modal} onClose={() => setModal(null)} />}

      {iframeOpen && iframeUrl && (
        <div className="iframe-overlay">
          <div className="iframe-box">
            <div className="iframe-header">
              <span>Payment Gateway</span>
              <button onClick={() => setIframeOpen(false)}>✕</button>
            </div>
            <iframe src={iframeUrl} title="Payment" className="payment-iframe" />
          </div>
        </div>
      )}

      <div className="checkout-container">
        {/* Card Preview */}
        <div className="card-preview">
          <div className="credit-card">
            <div className="card-chip">
              <div className="chip-lines"></div>
            </div>
            <div className="card-number-display">
              {rawCard.length > 0
                ? maskCardDisplay(rawCard).padEnd(19, '·')
                : '•••• •••• •••• ••••'}
            </div>
            <div className="card-meta">
              <div>
                <div className="card-label">Card Holder</div>
                <div className="card-value">{form.holderName || 'FULL NAME'}</div>
              </div>
              <div>
                <div className="card-label">Expires</div>
                <div className="card-value">{form.expMonth} / {form.expYear.slice(2)}</div>
              </div>
              <div className="card-network">
                <div className="visa-text">VISA</div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h1 className="form-title">Secure Checkout</h1>
          <p className="form-sub">Your payment info is encrypted and secure.</p>

          <div className="section-label">Personal Info</div>
          <div className="row-2">
            {field('holderName', 'Card Holder Name', 'text', 'John Doe')}
            {field('email', 'Email Address', 'email', 'john@example.com')}
          </div>

          <div className="section-label">Card Details</div>
          <div className="field">
            <label>Card Number</label>
            <div className="card-input-wrap">
              <input
                type="text"
                inputMode="numeric"
                placeholder="1234 5678 9012 3456"
                value={cardDisplayValue}
                onChange={handleCardChange}
                onFocus={() => setCardFocused(true)}
                onBlur={() => setCardFocused(false)}
                maxLength={19}
                className={errors.cardNumber ? 'error' : ''}
              />
              <span className="card-icon">💳</span>
            </div>
            {errors.cardNumber && <span className="err">{errors.cardNumber}</span>}
            {rawCard.length >= 13 && luhnCheck(rawCard) && (
              <span className="valid-check">✓ Valid card</span>
            )}
          </div>

          <div className="row-3">
            <div className="field">
              <label>Expiry Month</label>
              <select value={form.expMonth} onChange={e => setForm(f => ({ ...f, expMonth: e.target.value }))}>
                {MONTHS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Expiry Year</label>
              <select value={form.expYear} onChange={e => setForm(f => ({ ...f, expYear: e.target.value }))}>
                {YEARS.map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div className="field">
              <label>CVV / CVC</label>
              <div className="cvv-wrap">
                <input
                  type={cvvVisible ? 'text' : 'password'}
                  placeholder="•••"
                  maxLength={4}
                  value={form.cvv}
                  onChange={e => setForm(f => ({ ...f, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  className={errors.cvv ? 'error' : ''}
                />
                <button type="button" className="cvv-toggle" onClick={() => setCvvVisible(v => !v)}>
                  {cvvVisible ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.cvv && <span className="err">{errors.cvv}</span>}
            </div>
          </div>

          <div className="section-label">Payment</div>
          <div className="row-2">
            {field('amount', 'Amount', 'number', '100.00')}
            <div className="field">
              <label>Currency</label>
              <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="section-label">Billing Address</div>
          <div className="field">
            <label>Country</label>
            <select value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))}>
              {COUNTRIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          {field('address', 'Address', 'text', '123 Main St, City')}
          {field('phone', 'Phone', 'tel', '+1 234 567 8900')}

          <button type="submit" className={`pay-btn ${loading ? 'loading' : ''}`} disabled={loading}>
            {loading ? (
              <span className="spinner-wrap"><span className="spinner"></span>Processing...</span>
            ) : (
              `Pay ${form.amount ? Number(form.amount).toFixed(2) : '0.00'} ${form.currency}`
            )}
          </button>

          <div className="secure-badges">
            <span>🔒 SSL Secured</span>
            <span>🛡️ PCI DSS Compliant</span>
            <span>✅ 256-bit Encryption</span>
          </div>
        </form>
      </div>
    </div>
  );
}
