import {describe, it, expect, vi} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";
import {SetPasswordNotice} from "./SetPasswordNotice";
import {LocaleWrapper, MOCK_USER} from "../../tests/testHelpers";

const renderNotice = (user: typeof MOCK_USER | null, onCreate = vi.fn()) =>
	render(
		<LocaleWrapper>
			<SetPasswordNotice user={user} onCreate={onCreate} />
		</LocaleWrapper>,
	);

describe("SetPasswordNotice", () => {
	it("is shown for an account without a password (Google sign-in)", () => {
		renderNotice({...MOCK_USER, hasPassword: false});
		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText(/ви увійшли через google/i)).toBeInTheDocument();
	});

	it("is hidden when the account has a password", () => {
		renderNotice({...MOCK_USER, hasPassword: true});
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("is hidden when the flag is unknown (mock mode, older sessions)", () => {
		renderNotice(MOCK_USER);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("is hidden when nobody is signed in", () => {
		renderNotice(null);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("the button opens the form (calls onCreate)", () => {
		const onCreate = vi.fn();
		renderNotice({...MOCK_USER, hasPassword: false}, onCreate);
		fireEvent.click(screen.getByRole("button", {name: /створити пароль/i}));
		expect(onCreate).toHaveBeenCalledTimes(1);
	});
});
