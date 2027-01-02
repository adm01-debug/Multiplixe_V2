import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys } from '@/lib/queryClient';

// Hook para buscar cursos com cache
export const useCourses = (filters?: { category?: string; level?: string }) => {
  return useQuery({
    queryKey: queryKeys.courses.list(filters),
    queryFn: async () => {
      const query = supabase
        .from('courses')
        .select(`
          *,
          categories (*)
        `)
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      const { data, error } = await query;
      
      if (error) throw error;
      return data;
    },
  });
};

// Hook para buscar categorias com cache
export const useCategories = () => {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data;
    },
  });
};

// Hook para buscar trilhas de aprendizado com cache
export const useLearningPathsList = () => {
  return useQuery({
    queryKey: queryKeys.learningPaths.list(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learning_paths')
        .select(`
          *,
          learning_path_courses (
            course_id,
            order_index,
            courses (id, title, slug)
          )
        `)
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

// Hook para buscar progresso do usuário nas trilhas com cache
export const useUserLearningPathProgressCached = (userId: string) => {
  return useQuery({
    queryKey: [...queryKeys.learningPaths.list(), 'progress', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_learning_path_progress')
        .select('*')
        .eq('user_id', userId);
      
      if (error) throw error;
      
      // Transforma em mapa para fácil acesso
      const progressMap: Record<string, typeof data[0]> = {};
      data?.forEach((p) => {
        progressMap[p.learning_path_id] = p;
      });
      return progressMap;
    },
    enabled: !!userId,
  });
};

