import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AQIGauge } from '../components/dashboard/AQIGauge';
import { HealthAdvisory } from '../components/dashboard/HealthAdvisory';
import { ReportForm } from '../components/community/ReportForm';
import { ModeComparison } from '../components/travel/ModeComparison';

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
});
