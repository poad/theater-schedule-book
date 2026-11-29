import { Actor, Show, Theater, Title } from '../../types';
import { neon, NeonSessionContext } from '../neon';

import { useContext } from 'solid-js';

interface AddTitleProps {
  name: string;
  year: number;
  url?: string;
  onSuccess?: (title: Title | null) => void;
}

interface AddShowProps {
  titleId: string;
  showDate: Date;
  viewed: boolean;
  canceled: boolean;
  theaterId: string;
  onSuccess?: () => void;
}

interface Result<T = never> {
  data?: T;
  error?: Error;
}

export function useMutation() {
  const session = useContext(NeonSessionContext);

  const addTitle = async ({
    name,
    year,
    url,
    onSuccess,
  }: AddTitleProps): Promise<Result<Title>> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { data, error } = await neon
      .from('titles')
      .insert([{ name, year, url }])
      .select()
      .single<Title>();
    if (error) return { error: new Error(error.message) };

    onSuccess?.(data);
    return { data };
  };

  const addTheater = async ({
    name,
    onSuccess,
  }: {
    name: string;
    onSuccess?: (theater: Theater | null) => void;
  }): Promise<Result<Theater>> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { data, error } = await neon
      .from('theaters')
      .insert([{ name }])
      .select()
      .single<Theater>();
    if (error) return { error: new Error(error.message) };

    onSuccess?.(data);
    return { data };
  };

  const addShow = async ({
    titleId,
    showDate,
    viewed,
    canceled,
    theaterId,
    onSuccess,
  }: AddShowProps): Promise<Result<Show>> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { data: newEntity, error } = await neon
      .from('shows')
      .insert([{ show_date: showDate.getTime(), viewed, canceled }])
      .select()
      .single<Show>();
    if (error) return { error: new Error(error.message) };

    const { error: theaterError } = await neon
      .from('shows_theater')
      .insert([{ show_id: newEntity.id, theater_id: theaterId }]);
    if (theaterError) return { error: new Error(theaterError.message) };

    const { error: titleError } = await neon
      .from('titles_shows')
      .insert([{ title_id: titleId, show_id: newEntity.id }]);
    if (titleError) return { error: new Error(titleError.message) };

    onSuccess?.();
    return { data: newEntity };
  };

  const updateShowViewed = async ({
    id,
    status,
    onSuccess,
  }: {
    id: string;
    status: boolean;
    onSuccess?: () => void;
  }): Promise<Result> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { error } = await neon
      .from('shows')
      .update({ viewed: status })
      .match({ id })
      .select()
      .maybeSingle();
    if (error) return { error: new Error(error.message) };

    onSuccess?.();
    return {};
  };

  const updateShowCanceled = async ({
    id,
    status,
    onSuccess,
  }: {
    id: string;
    status: boolean;
    onSuccess?: () => void;
  }): Promise<Result> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { error } = await neon
      .from('shows')
      .update({ canceled: status })
      .match({ id })
      .select()
      .maybeSingle();
    if (error) return { error: new Error(error.message) };

    onSuccess?.();
    return {};
  };

  const updateShowSkipped = async ({
    id,
    skipped,
    onSuccess,
  }: {
    id: string;
    skipped: boolean;
    onSuccess?: () => void;
  }): Promise<Result> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { error } = await neon
      .from('shows')
      .update({ skipped })
      .match({ id })
      .select()
      .maybeSingle();
    if (error) return { error: new Error(error.message) };

    onSuccess?.();
    return {};
  };

  const addActor = async ({
    name,
    onSuccess,
  }: {
    name: string;
    onSuccess?: (actor: Actor | null) => void;
  }): Promise<Result<Actor>> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { data, error } = await neon.from('actors').insert([{ name }]).select().single<Actor>();
    if (error) return { error: new Error(error.message) };

    onSuccess?.(data);
    return { data };
  };

  const delShow = async ({
    id,
    onSuccess,
  }: {
    id: string;
    onSuccess?: () => void;
  }): Promise<Result> => {
    if (!session()) {
      return { error: new Error('uninitialized') };
    }

    const { error: titleError } = await neon
      .from('titles_shows')
      .delete()
      .match({ show_id: id })
      .select()
      .maybeSingle();
    if (titleError) return { error: new Error(titleError.message) };

    const { error: theaterError } = await neon
      .from('shows_theater')
      .delete()
      .match({ show_id: id })
      .select()
      .maybeSingle();
    if (theaterError) return { error: new Error(theaterError.message) };

    const { error: showError } = await neon
      .from('shows')
      .delete()
      .match({ id })
      .select()
      .maybeSingle();
    if (showError) return { error: new Error(showError.message) };

    onSuccess?.();
    return {};
  };

  return {
    addTitle,
    addShow,
    delShow,
    updateShowViewed,
    updateShowCanceled,
    updateShowSkipped,
    addActor,
    addTheater,
  };
}
