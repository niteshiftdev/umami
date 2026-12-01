import { hasBlockedIp } from '../detect';
import { getIpAddress } from '../ip';

const IP = '127.0.0.1';
const BAD_IP = '127.127.127.127';

test('getIpAddress: Custom header', () => {
  process.env.CLIENT_IP_HEADER = 'x-custom-ip-header';

  expect(getIpAddress(new Headers({ 'x-custom-ip-header': IP }))).toEqual(IP);
});

test('getIpAddress: CloudFlare header', () => {
  expect(getIpAddress(new Headers({ 'cf-connecting-ip': IP }))).toEqual(IP);
});

test('getIpAddress: Standard header', () => {
  expect(getIpAddress(new Headers({ 'x-forwarded-for': IP }))).toEqual(IP);
});

test('getIpAddress: No header', () => {
  expect(getIpAddress(new Headers())).toEqual(null);
});

describe('hasBlockedIp', () => {
  const originalIgnoreIp = process.env.IGNORE_IP;

  afterEach(() => {
    if (originalIgnoreIp === undefined) {
      delete process.env.IGNORE_IP;
    } else {
      process.env.IGNORE_IP = originalIgnoreIp;
    }
  });

  test('returns false when IGNORE_IP is empty or unset', () => {
    delete process.env.IGNORE_IP;
    expect(hasBlockedIp('10.0.0.1')).toBe(false);

    process.env.IGNORE_IP = '';
    expect(hasBlockedIp('10.0.0.1')).toBe(false);
  });

  test('matches exact IPv4 and IPv6 addresses', () => {
    process.env.IGNORE_IP = '10.0.0.1, 2001:db8::1';

    expect(hasBlockedIp('10.0.0.1')).toBe(true);
    expect(hasBlockedIp('2001:0db8::1')).toBe(true);
    expect(hasBlockedIp('10.0.0.2')).toBe(false);
  });

  test('matches IPv4 CIDR ranges', () => {
    process.env.IGNORE_IP = '10.0.0.0/8';

    expect(hasBlockedIp('10.1.2.3')).toBe(true);
    expect(hasBlockedIp('192.168.1.1')).toBe(false);
  });

  test('matches IPv6 CIDR ranges', () => {
    process.env.IGNORE_IP = '2001:db8::/32';

    expect(hasBlockedIp('2001:db8::42')).toBe(true);
    expect(hasBlockedIp('2001:db9::1')).toBe(false);
  });

  test('returns false for malformed client IP', () => {
    process.env.IGNORE_IP = '10.0.0.0/8, not-an-ip';

    expect(hasBlockedIp('not-an-ip')).toBe(false);
    expect(hasBlockedIp('')).toBe(false);
  });

  test('filters empty entries from trailing or repeated commas', () => {
    process.env.IGNORE_IP = '10.0.0.1, , ';

    expect(hasBlockedIp('10.0.0.1')).toBe(true);
    expect(hasBlockedIp('10.0.0.2')).toBe(false);
  });

  test('normalizes IPv4-mapped IPv6 addresses for exact and CIDR matches', () => {
    process.env.IGNORE_IP = '10.0.0.0/8, 192.168.1.10';

    expect(hasBlockedIp('::ffff:10.1.2.3')).toBe(true);
    expect(hasBlockedIp('::ffff:192.168.1.10')).toBe(true);
    expect(hasBlockedIp('::ffff:192.168.1.11')).toBe(false);
  });
});
