import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SustainablePage from '../pages/SustainablePage';
import { PreferencesForm } from '../components/settings/PreferencesForm';
import { ActionPlanCard } from '../components/dashboard/ActionPlanCard';
import * as api from '../services/api';

describe('Page & Feature Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('SustainablePage lets users toggle choices and explains direct impact', async () => {
    vi.spyOn(api, 'fetchSustainableAlts').mockResolvedValue({
      success: true,
      data: {
        usedFallback: false,
        alternatives: [
          {
            id: 'alt-1',
            currentActivity: 'Solo Driving',
            alternative: 'Carpooling with Colleagues',
            category: 'Transport',
            emissionReduction: 'Up to 50–75% lower per-person trip emissions',
            difficulty: 'easy',
            reason: 'Dividing one vehicle cuts tailpipe CO2 and NO2 per person.',
            icon: 'users',
          },
          {
            id: 'alt-2',
            currentActivity: 'Open Burning',
            alternative: 'Composting Organics',
            category: 'Home',
            emissionReduction: 'Prevents acute local PM2.5 plumes',
            difficulty: 'easy',
            reason: 'Avoids direct smoke emission at breathing height.',
            icon: 'recycle',
          },
        ],
      },
    });

    render(<SustainablePage />);

    expect(
      await screen.findByText(/Direct Impact of Your Choices/i)
    ).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /Composting Organics/i });
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('ActionPlanCard toggles bookmark aria-pressed state', () => {
    const onToggleSave = vi.fn();
    const rec = {
      id: 'r1',
      title: 'Run True HEPA Filter',
      category: 'indoor' as const,
      priority: 'high' as const,
      action: 'Run HEPA in bedrooms.',
      reason: 'Lowers indoor PM2.5.',
      impact: 'Cleaner indoor air',
      timeOfDay: 'Evening',
      icon: 'home',
    };

    render(
      <MemoryRouter>
        <ActionPlanCard
          city="New Delhi"
          aqi={220}
          recommendations={[rec]}
          savedRecommendations={[]}
          loading={false}
          onToggleSave={onToggleSave}
        />
      </MemoryRouter>
    );

    const saveBtn = screen.getByRole('button', { name: /Save Run True HEPA Filter/i });
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(saveBtn);
    expect(onToggleSave).toHaveBeenCalledWith(rec);
  });

  it('PreferencesForm submits updated city and displays accessible confirmation', async () => {
    vi.spyOn(api, 'savePreferencesToServer').mockResolvedValue({
      success: true,
      data: {
        city: 'Tokyo',
        householdSize: 3,
        commuteType: 'public-transport',
        outdoorPreferences: ['walking'],
        indoorConcerns: ['ventilation'],
        lifestyle: 'moderate',
        notifications: true,
        theme: 'dark',
      },
    });

    render(<PreferencesForm />);
    const cityInput = screen.getByLabelText(/City or Postal Code/i);
    fireEvent.change(cityInput, { target: { value: 'Tokyo' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Preferences/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /Preferences saved successfully/i
    );
  });
});
