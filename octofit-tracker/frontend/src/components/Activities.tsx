import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type ActivityRecord = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; activities: ActivityRecord[] };

export default function Activities() {
  const [state, setState] = useState<ActivitiesState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ activities: ActivityRecord[] }>('/api/activities')
      .then(({ activities }) => {
        if (!cancelled) setState({ status: 'success', activities });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unable to load activities.',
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
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        {state.status === 'loading' && <p role="status">Loading activities...</p>}
        {state.status === 'error' && <p role="alert">Unable to load activities: {state.message}</p>}
        {state.status === 'success' && state.activities.length === 0 && <p>No activities yet.</p>}
        {state.status === 'success' && state.activities.length > 0 && (
          <ul className="list-group">
            {state.activities.map((activity, index) => (
              <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
                <strong>{activity.type}</strong>: {activity.minutes} minutes, {activity.points} points
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
