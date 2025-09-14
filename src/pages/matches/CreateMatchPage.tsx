// src/pages/matches/CreateMatchPage.tsx
import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateMatchMutation, useGetTeamsQuery } from '../../services/api';

export function CreateMatchPage() {
  const navigate = useNavigate();
  const [createMatch, { isLoading }] = useCreateMatchMutation();
  const { data: teams } = useGetTeamsQuery();
  
  const [formData, setFormData] = useState({
    homeTeamId: '',
    awayTeamId: '',
    venue: '',
    format: 'T20' as const,
    overs: 20,
    startsAt: '',
    description: ''
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (formData.homeTeamId === formData.awayTeamId) {
      alert('Please select different teams for home and away');
      return;
    }

    try {
      const match = await createMatch(formData).unwrap();
      navigate(`/matches/${match.id}`);
    } catch (error) {
      console.error('Failed to create match:', error);
    }
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Match</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Teams Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Home Team *
              </label>
              <select
                required
                value={formData.homeTeamId}
                onChange={(e) => updateField('homeTeamId', e.target.value)}
                className="input-field"
              >
                <option value="">Select Home Team</option>
                {teams?.map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Away Team *
              </label>
              <select
                required
                value={formData.awayTeamId}
                onChange={(e) => updateField('awayTeamId', e.target.value)}
                className="input-field"
              >
                <option value="">Select Away Team</option>
                {teams?.map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Match Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Venue
              </label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="Match venue"
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Format
              </label>
              <select
                value={formData.format}
                onChange={(e) => updateField('format', e.target.value)}
                className="input-field"
              >
                <option value="T10">T10 (10 Overs)</option>
                <option value="T20">T20 (20 Overs)</option>
                <option value="ODI">ODI (50 Overs)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Overs
              </label>
              <input
                type="number"
                min="5"
                max="50"
                value={formData.overs}
                onChange={(e) => updateField('overs', parseInt(e.target.value))}
                className="input-field"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Match Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={formData.startsAt}
              onChange={(e) => updateField('startsAt', e.target.value)}
              className="input-field"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Match description or notes..."
              rows={3}
              className="input-field"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/matches')}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating...' : 'Create Match'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}