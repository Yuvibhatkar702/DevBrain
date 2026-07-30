export const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
export const formatDate = (date: any) => new Date(date).toLocaleDateString();

export const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner': return 'bg-green-500/20 text-green-500';
    case 'intermediate': return 'bg-yellow-500/20 text-yellow-500';
    case 'advanced': return 'bg-red-500/20 text-red-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'low': return 'bg-blue-500/20 text-blue-500';
    case 'medium': return 'bg-orange-500/20 text-orange-500';
    case 'high': return 'bg-red-500/20 text-red-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'not_started': return 'bg-gray-500/20 text-gray-500';
    case 'in_progress': return 'bg-blue-500/20 text-blue-500';
    case 'completed': return 'bg-green-500/20 text-green-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};
