import {useCallback, useEffect, useMemo, useState} from "react";

interface AsyncState<T> {
	data: T | null;
	loading: boolean;
	error: boolean;
}

export interface UseAsyncDataResult<T> extends AsyncState<T> {
	/** Loads the data again (e.g. after a change). */
	reload: () => void;
	/** Replaces the data without a request — for instant updates after a successful change. */
	setData: (updater: (current: T | null) => T | null) => void;
}

/**
 * Loads data when the component appears and whenever `loader` changes.
 *
 * `loader` must be stable (wrap it in `useCallback`), otherwise it would run on every render.
 * A late answer of an outdated request is ignored, so quickly changing a search box can never
 * show the result of an older query.
 */
export function useAsyncData<T>(
	loader: () => Promise<T>,
): UseAsyncDataResult<T> {
	const [version, setVersion] = useState(0);
	// A new object for every request: "loading" means that the last settled request is not this one
	// (derived during render, so no state has to be set synchronously inside the effect)
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const request = useMemo(() => ({}), [loader, version]);
	const [settled, setSettled] = useState<{
		request: object | null;
		data: T | null;
		error: boolean;
	}>({
		request: null,
		data: null,
		error: false,
	});

	useEffect(() => {
		let outdated = false;
		loader()
			.then((data) => {
				if (!outdated) setSettled({request, data, error: false});
			})
			.catch(() => {
				if (!outdated)
					setSettled((previous) => ({...previous, request, error: true}));
			});
		return () => {
			outdated = true;
		};
	}, [loader, request]);

	const reload = useCallback(() => setVersion((v) => v + 1), []);
	const setData = useCallback(
		(updater: (current: T | null) => T | null) =>
			setSettled((previous) => ({...previous, data: updater(previous.data)})),
		[],
	);

	const isCurrent = settled.request === request;
	return {
		data: settled.data,
		loading: !isCurrent,
		error: isCurrent && settled.error,
		reload,
		setData,
	};
}
