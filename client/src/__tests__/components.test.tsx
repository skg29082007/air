import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AQIGauge } from '../components/dashboard/AQIGauge';
import { HealthAdvisory } from '../components/dashboard/HealthAdvisory';
import { ReportForm } from '../components/community/ReportForm';
import { ModeComparison } from '../components/travel/ModeComparison';
import { RoomCard } from '../components/indoor/RoomCard';
import { OnboardingFlow } from '../components/onboarding/OnboardingFlow';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';

describe('AirWise AI UI Components & Accessibility', () => {
  it('renders AQIGauge with accessible image role and value', () => {
    render(<AQIGauge aqi={185} category="Unhealthy" dominantPollutant="pm25" />);
    expect(
      screen.getByRole('img', { name: /Air Quality Index gauge showing 185 \(Unhealthy\)/i })
    ).toBeInTheDocument();
    expect(screen.getByText('185')).toBeInTheDocument();
  });

  it('HealthAdvisory clearly distinguishes Sample Data from Measured Data', () => {
    const { rerender } = render(
      <HealthAdvisory
        aqi={160}
        advisory="Avoid prolonged outdoor exertion."
        source="Sample Demonstration Data"
        timestamp="2026-11-27T12:00:00Z"
        isSimulated={true}
      />
    );
    expect(screen.getByText('Sample Data')).toBeInTheDocument();

    rerender(
      <HealthAdvisory
        aqi={42}
        advisory="Air quality is satisfactory."
        source="Open-Meteo Atmospheric Monitoring (CAMS)"
        timestamp="2026-11-27T12:00:00Z"
        isSimulated={false}
      />
    );
    expect(screen.getByText('Measured Data')).toBeInTheDocument();
  });

  it('ReportForm has labeled inputs and validates short descriptions', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<ReportForm onSubmit={onSubmit} loading={false} />);

    const locationInput = screen.getByLabelText(/Location \/ Landmark/i);
    const descInput = screen.getByLabelText(/Observation Description/i);

    fireEvent.change(locationInput, { target: { value: 'Main Street' } });
    fireEvent.change(descInput, { target: { value: 'abc' } });
    fireEvent.submit(descInput.closest('form')!);

    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 5 characters/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('ModeComparison displays high pollution exposure notice when AQI > 150', () => {
    render(
      <ModeComparison
        aqi={220}
        options={[
          {
            mode: 'Public Transport',
            duration: '25 min',
            emissions: 'Low',
            exposure: 'Low-Moderate',
            recommendation: 'Best balance during high smog.',
            score: 92,
            icon: 'train',
            isRecommended: true,
          },
        ]}
      />
    );
    expect(screen.getByText(/High Pollution Exposure Notice \(AQI 220\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Recommended Choice/i)).toBeInTheDocument();
  });

  it('RoomCard toggles aria-expanded when showing benefit details', () => {
    render(
      <RoomCard
        tip={{
          id: 't1',
          title: 'Use True HEPA Filter',
          description: 'Run HEPA in bedrooms.',
          benefit: 'Captures 99.97% of 0.3-micron particulates.',
          priority: 'high',
          category: 'Purification',
          icon: 'filter',
        }}
      />
    );
    const btn = screen.getByRole('button', { name: /Purpose & Expected Benefit/i });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Captures 99\.97%/i)).toBeInTheDocument();
  });

  it('OnboardingFlow renders accessible dialog and supports step navigation', async () => {
    render(<OnboardingFlow />);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText(/Your City or Postal Code/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(await screen.findByText(/Household & Daily Commute/i)).toBeInTheDocument();
  });

  it('ErrorBoundary catches render errors and displays accessible alert', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Test crash');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/Something went wrong/i);
    spy.mockRestore();
  });
});
