import { Navigate, useParams } from 'react-router-dom';

export default function TechnologyDetailPage() {
  const { id } = useParams();
  return <Navigate to={`/subjects/${id}`} replace />;
}
