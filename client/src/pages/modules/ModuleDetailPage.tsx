import { Navigate, useParams } from 'react-router-dom';

export default function ModuleDetailPage() {
  const { techId, moduleId } = useParams();
  return <Navigate to={`/subjects/${techId}?module=${moduleId}`} replace />;
}
