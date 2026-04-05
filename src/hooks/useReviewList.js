import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "../context/ToastContext.jsx";
import { supabase } from "../../lib/supabaseClient.js";

const LOAD_FAILED = "Could not load reviews. Please try again.";

/**
 * Shared list + realtime subscription for reviews. Pass stable fetchRows / matchInsert (useCallback).
 *
 * @param {object} options
 * @param {unknown} options.queryKey - When it changes, list resets and refetches (e.g. trainer name).
 * @param {() => Promise<Array>} options.fetchRows
 * @param {(rows: Array) => Array} options.mapRows
 * @param {string} options.channelName - Unique Supabase Realtime channel name.
 * @param {string} [options.postgresFilter] - e.g. "type=eq.testimonial"; if set, all matching INSERTs refresh.
 * @param {(row: object) => boolean} [options.matchInsert] - If postgresFilter omitted, used to filter INSERT payloads.
 * @param {import('@supabase/supabase-js').SupabaseClient} [options.supabaseClient]
 */
export function useReviewList({
  queryKey,
  fetchRows,
  mapRows,
  channelName,
  postgresFilter,
  matchInsert,
  supabaseClient = supabase,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const initialFetchDone = useRef(false);
  const refreshRef = useRef(async () => {});
  const addToast = useToast();

  // Supabase channels are keyed by name; reuse + resubscribe races cause
  // "cannot add postgres_changes ... after subscribe()". One stable id per hook instance.
  const realtimeChannelId = useRef(
    `rt-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`
  ).current;

  const refresh = useCallback(async () => {
    if (!initialFetchDone.current) setLoading(true);
    try {
      const rows = await fetchRows();
      setItems(mapRows(rows));
    } catch (e) {
      console.error(e);
      if (!initialFetchDone.current) {
        addToast(LOAD_FAILED, "error");
      }
    } finally {
      if (!initialFetchDone.current) {
        initialFetchDone.current = true;
        setLoading(false);
      }
    }
  }, [fetchRows, mapRows, addToast]);

  refreshRef.current = refresh;

  useEffect(() => {
    initialFetchDone.current = false;
    setLoading(true);
  }, [queryKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const useFilter = postgresFilter != null;
    const useMatch = typeof matchInsert === "function";
    if (!useFilter && !useMatch) return undefined;

    const config = {
      event: "INSERT",
      schema: "public",
      table: "reviews",
      ...(useFilter ? { filter: postgresFilter } : {}),
    };

    const uniqueChannelName = `${channelName}:${realtimeChannelId}`;

    const channel = supabaseClient
      .channel(uniqueChannelName)
      .on("postgres_changes", config, (payload) => {
        if (useFilter) {
          void refreshRef.current();
          return;
        }
        if (matchInsert(payload.new)) void refreshRef.current();
      })
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, [channelName, realtimeChannelId, postgresFilter, matchInsert, supabaseClient]);

  return { items, loading, refresh };
}
