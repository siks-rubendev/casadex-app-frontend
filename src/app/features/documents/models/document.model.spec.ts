import { computeExpiryStatus } from './document.model';

describe('computeExpiryStatus', () => {
  // RF-7: returns 'expired' for a past date
  it('test_computeExpiryStatus_returns_expired_for_past_date', () => {
    expect(computeExpiryStatus('2020-01-01')).toBe('expired');
  });

  // RF-7: returns 'expiring-soon' for a date within 30 days
  it('test_computeExpiryStatus_returns_expiring_soon_for_date_within_30_days', () => {
    const future = new Date();
    future.setDate(future.getDate() + 15);
    const iso = future.toISOString().split('T')[0];
    expect(computeExpiryStatus(iso)).toBe('expiring-soon');
  });

  // RF-7: returns 'ok' for a date over 30 days in the future
  it('test_computeExpiryStatus_returns_ok_for_date_over_30_days', () => {
    const future = new Date();
    future.setDate(future.getDate() + 45);
    const iso = future.toISOString().split('T')[0];
    expect(computeExpiryStatus(iso)).toBe('ok');
  });

  // RF-7: returns 'none' for null
  it('test_computeExpiryStatus_returns_none_for_null', () => {
    expect(computeExpiryStatus(null)).toBe('none');
  });

  // RF-7: returns 'expiring-soon' for today
  it('test_computeExpiryStatus_returns_expiring_soon_for_today', () => {
    const today = new Date();
    const iso = today.toISOString().split('T')[0];
    expect(computeExpiryStatus(iso)).toBe('expiring-soon');
  });

  // Edge case: exactly 30 days in the future → 'expiring-soon'
  it('test_computeExpiryStatus_returns_expiring_soon_for_exactly_30_days', () => {
    const future = new Date();
    future.setDate(future.getDate() + 30);
    const iso = future.toISOString().split('T')[0];
    expect(computeExpiryStatus(iso)).toBe('expiring-soon');
  });

  // Edge case: 31 days in the future → 'ok'
  it('test_computeExpiryStatus_returns_ok_for_31_days', () => {
    const future = new Date();
    future.setDate(future.getDate() + 31);
    const iso = future.toISOString().split('T')[0];
    expect(computeExpiryStatus(iso)).toBe('ok');
  });
});
