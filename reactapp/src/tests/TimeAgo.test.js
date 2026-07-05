import { render, screen } from '@testing-library/react';
import TimeAgo from '../components/TimeAgo';

describe('TimeAgo Component', () => {
  test('displays "now" for very recent timestamps', () => {
    const now = new Date().toISOString();
    render(<TimeAgo dateString={now} />);
    expect(screen.getByText('now')).toBeInTheDocument();
  });

  test('displays minutes ago for timestamps within an hour', () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    render(<TimeAgo dateString={fiveMinutesAgo} />);
    expect(screen.getByText('5m')).toBeInTheDocument();
  });

  test('displays hours ago for timestamps within a day', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    render(<TimeAgo dateString={twoHoursAgo} />);
    expect(screen.getByText('2h')).toBeInTheDocument();
  });

  test('displays days ago for timestamps within a week', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    render(<TimeAgo dateString={threeDaysAgo} />);
    expect(screen.getByText('3d')).toBeInTheDocument();
  });

  test('displays "now" when no dateString provided', () => {
    render(<TimeAgo />);
    expect(screen.getByText('now')).toBeInTheDocument();
  });

  test('shows edited indicator when updatedAt is different from createdAt', () => {
    const createdAt = new Date(Date.now() - 60 * 60 * 1000).toISOString(); // 1 hour ago
    const updatedAt = new Date(Date.now() - 30 * 60 * 1000).toISOString(); // 30 minutes ago
    render(<TimeAgo dateString={createdAt} updatedAt={updatedAt} />);
    expect(screen.getByText('edited 1h')).toBeInTheDocument();
  });
});