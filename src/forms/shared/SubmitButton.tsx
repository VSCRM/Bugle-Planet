import {Loader2} from "lucide-react";

interface SubmitButtonProps {
	loading: boolean;
	disabled?: boolean;
	label: string;
	loadingLabel?: string;
	/** No top margin: for a button that stands in one row with other buttons. */
	flush?: boolean;
}

/** Primary submit button with loading state. */
export function SubmitButton({
	loading,
	disabled = false,
	label,
	loadingLabel = "Loading…",
	flush = false,
}: SubmitButtonProps): React.ReactElement {
	return (
		<button
			type="submit"
			className="btn btn--primary btn--full"
			disabled={disabled || loading}
			aria-busy={loading}
			style={flush ? undefined : {marginTop: 8}}>
			{loading ? (
				<>
					<Loader2
						size={18}
						style={{animation: "spin 1s linear infinite"}}
						aria-hidden="true"
					/>
					{loadingLabel}
				</>
			) : (
				label
			)}
		</button>
	);
}
