import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {Routes, Route} from "react-router";
import {ResetPasswordPage} from "./ResetPasswordPage";
import {TestWrapper} from "../../tests/testHelpers";

describe("ResetPasswordPage", () => {
	it("says what is wrong when the page is opened without an e-mail, instead of repeating the page title", () => {
		render(
			<TestWrapper initialRoute="/reset-password">
				<Routes>
					<Route path="/reset-password" element={<ResetPasswordPage />} />
				</Routes>
			</TestWrapper>,
		);
		expect(screen.getByRole("alert")).toHaveTextContent(
			"Це посилання для скидання пароля неповне. Запросіть новий код.",
		);
		expect(screen.queryByText("Новий пароль")).toBeNull();
	});
});
