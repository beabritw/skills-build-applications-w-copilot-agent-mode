import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type TeamRecord = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

type TeamsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; teams: TeamRecord[] };

export default function Teams() {
  const [state, setState] = useState<TeamsState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ teams: TeamRecord[] }>('/api/teams')
      .then(({ teams }) => {
        if (!cancelled) setState({ status: 'success', teams });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unable to load teams.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {state.status === 'loading' && <p role="status">Loading teams...</p>}
        {state.status === 'error' && <p role="alert">Unable to load teams: {state.message}</p>}
        {state.status === 'success' && state.teams.length === 0 && <p>No teams yet.</p>}
        {state.status === 'success' && state.teams.length > 0 && (
          <ul className="list-group">
            {state.teams.map((team, index) => (
              <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
                <strong>{team.name}</strong>
                {team.mascot && <span> — {team.mascot}</span>}
                {team.members && team.members.length > 0 && (
                  <div>Members: {team.members.join(', ')}</div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
