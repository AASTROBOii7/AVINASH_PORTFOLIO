import { useState } from 'react'

const loans = [
  { label: 'You lent for lunch', amount: 600 },
  { label: 'Meera lent for a lab manual', amount: -450 },
  { label: 'You lent for a cab', amount: 250 },
].map((loan, i, all) => ({
  ...loan,
  // Balance before this loan, which is where its bar begins once netted.
  start: all.slice(0, i).reduce((sum, l) => sum + l.amount, 0),
}))
const net = loans.reduce((sum, loan) => sum + loan.amount, 0)
const MAX = 600

/** Three loans with one friend fold into the single balance that matters. */
export default function LoanDemo() {
  const [netted, setNetted] = useState(false)
  return (
    <div className="demo loan" data-netted={netted}>
      <div className="loan-head">
        <p aria-live="polite">{netted ? `Meera owes you ₹${net}` : 'Three open loans with Meera'}</p>
        <button type="button" className="demo-button" onClick={() => setNetted(!netted)}>
          {netted ? 'Show loans' : 'Net the balance'}
        </button>
      </div>
      <ul className="loan-rows">
        {/* When netted, the bars line up end to end and walk to the final balance. */}
        {loans.map(({ label, amount, start }) => (
          <li key={label}>
            <span className="loan-label">{label}</span>
            <span className="loan-track">
              <span
                className={amount > 0 ? 'loan-bar' : 'loan-bar loan-bar-owed'}
                style={{
                  width: `${(Math.abs(amount) / MAX) * 50}%`,
                  left: `${50 + (Math.min(amount, 0) / MAX) * 50}%`,
                  '--shift': `${(start / Math.abs(amount)) * 100}%`,
                }}
              />
            </span>
            <span className="num">₹{Math.abs(amount)}</span>
          </li>
        ))}
        <li className="loan-net">
          <span className="loan-label">Net balance</span>
          <span className="loan-track">
            <span className="loan-bar" style={{ width: `${(net / MAX) * 50}%`, left: '50%' }} />
          </span>
          <span className="num">₹{net}</span>
        </li>
      </ul>
    </div>
  )
}
