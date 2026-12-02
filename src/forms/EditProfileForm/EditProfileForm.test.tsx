import {describe, it, expect, vi, beforeEach} from "vitest";
import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {EditProfileForm} from "./EditProfileForm";
import {LocaleWrapper, MOCK_USER} from "../../tests/testHelpers";

const renderForm = (
	onCancel = vi.fn(),
	onSave: () => Promise<void | boolean> = vi
		.fn<() => Promise<void>>()
		.mockResolvedValue(undefined),
) =>
	render(
		<LocaleWrapper>
			<EditProfileForm
				user={MOCK_USER}
				onSave={onSave}
				onCancel={onCancel}
				loading={false}
			/>
		</LocaleWrapper>,
	);

describe("EditProfileForm", () => {
	it("renders the form heading", () => {
		renderForm();
		expect(screen.getByText("Редагування профілю")).toBeInTheDocument();
	});

	it("renders nickname input pre-filled with current nickname", () => {
		renderForm();
		expect(screen.getByPlaceholderText(/нікнейм/i)).toHaveValue(
			MOCK_USER.nickname,
		);
	});

	it("renders the password input empty", () => {
		renderForm();
		expect(document.querySelector('input[name="password"]')).toHaveValue("");
	});

	it("shows a password error when a weak password is entered", () => {
		renderForm();
		fireEvent.change(document.querySelector('input[name="password"]')!, {
			target: {name: "password", value: "weak"},
		});
		expect(screen.getByRole("alert")).toBeInTheDocument();
	});

	it("disables the submit button when there is a password error", () => {
		renderForm();
		fireEvent.change(document.querySelector('input[name="password"]')!, {
			target: {name: "password", value: "weak"},
		});
		expect(screen.getByRole("button", {name: /зберегти/i})).toBeDisabled();
	});

	it("calls onCancel when the cancel button is clicked", () => {
		const onCancel = vi.fn();
		renderForm(onCancel);
		fireEvent.click(screen.getByRole("button", {name: /скасувати/i}));
		expect(onCancel).toHaveBeenCalledTimes(1);
	});
	describe("current password", () => {
		const type = (name: string, value: string): void => {
			fireEvent.change(document.querySelector(`input[name="${name}"]`)!, {
				target: {name, value},
			});
		};

		it("is hidden until a new password is typed", () => {
			renderForm();
			expect(
				document.querySelector('input[name="currentPassword"]'),
			).toBeNull();
			type("password", "NewSecure4");
			expect(
				document.querySelector('input[name="currentPassword"]'),
			).toBeInTheDocument();
		});

		it("sends the current password together with the new one", async () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			renderForm(vi.fn(), onSave);
			type("password", "NewSecure4");
			type("currentPassword", "OldSecure4");

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
			expect(onSave).toHaveBeenCalledWith({
				password: "NewSecure4",
				currentPassword: "OldSecure4",
			});
		});

		it("clears both password fields after a successful save", async () => {
			renderForm();
			type("password", "NewSecure4");
			type("currentPassword", "OldSecure4");

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() =>
				expect(document.querySelector('input[name="password"]')).toHaveValue(
					"",
				),
			);
		});

		it("keeps what the user typed when saving failed (e.g. wrong current password)", async () => {
			const onSave = vi.fn<() => Promise<boolean>>().mockResolvedValue(false);
			renderForm(vi.fn(), onSave);
			type("password", "NewSecure4");
			type("currentPassword", "WrongOne1");

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
			expect(document.querySelector('input[name="password"]')).toHaveValue(
				"NewSecure4",
			);
			expect(
				document.querySelector('input[name="currentPassword"]'),
			).toHaveValue("WrongOne1");
		});
	});
	describe("Google account without a password", () => {
		const renderGoogleForm = (
			onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
		) =>
			render(
				<LocaleWrapper>
					<EditProfileForm
						user={{...MOCK_USER, hasPassword: false}}
						onSave={onSave}
						onCancel={vi.fn()}
						loading={false}
					/>
				</LocaleWrapper>,
			);

		const type = (name: string, value: string): void => {
			fireEvent.change(document.querySelector(`input[name="${name}"]`)!, {
				target: {name, value},
			});
		};

		it("labels the field 'create a password' instead of 'new password'", () => {
			renderGoogleForm();
			expect(screen.getByText("Створити пароль")).toBeInTheDocument();
		});

		it("never asks for a current password, there is none", () => {
			renderGoogleForm();
			type("password", "FirstPass4");
			expect(
				document.querySelector('input[name="currentPassword"]'),
			).toBeNull();
		});

		it("saves the first password without currentPassword", async () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			renderGoogleForm(onSave);
			type("password", "FirstPass4");

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
			expect(onSave).toHaveBeenCalledWith({password: "FirstPass4"});
		});
	});
	describe("journalist fields (full name and photo)", () => {
		const JOURNALIST = {
			...MOCK_USER,
			role: "JOURNALIST" as const,
			fullName: "Олена Петренко",
		};
		const renderJournalist = (
			onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
			user: typeof MOCK_USER = JOURNALIST,
		) =>
			render(
				<LocaleWrapper>
					<EditProfileForm
						user={user}
						onSave={onSave}
						onCancel={vi.fn()}
						loading={false}
					/>
				</LocaleWrapper>,
			);

		beforeEach(() => {
			URL.createObjectURL = vi.fn(() => "blob:preview");
			URL.revokeObjectURL = vi.fn();
		});

		it("are shown to a journalist, with the current name filled in", () => {
			renderJournalist();
			expect(screen.getByLabelText(/ПІБ/)).toHaveValue("Олена Петренко");
			expect(screen.getByText("Обрати фото")).toBeInTheDocument();
		});

		it("are not shown to a reader or an administrator", () => {
			const {unmount} = renderJournalist(undefined, {
				...MOCK_USER,
				role: "USER",
			});
			expect(screen.queryByLabelText(/ПІБ/)).not.toBeInTheDocument();
			unmount();
			renderJournalist(undefined, {...MOCK_USER, role: "ADMIN"});
			expect(screen.queryByLabelText(/ПІБ/)).not.toBeInTheDocument();
		});

		it("save a changed full name", async () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			renderJournalist(onSave);
			fireEvent.change(screen.getByLabelText(/ПІБ/), {
				target: {name: "fullName", value: "Олена Петренко-Кравець"},
			});

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() =>
				expect(onSave).toHaveBeenCalledWith({
					fullName: "Олена Петренко-Кравець",
				}),
			);
		});

		it("do not send the full name when it did not change", async () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			renderJournalist(onSave);
			fireEvent.change(screen.getByLabelText(/Нікнейм/i), {
				target: {name: "nickname", value: "NewNick"},
			});

			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));

			await waitFor(() =>
				expect(onSave).toHaveBeenCalledWith({nickname: "NewNick"}),
			);
		});

		it("preview a chosen photo and send the file", async () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			const {container} = renderJournalist(onSave);
			const file = new File(["x"], "me.png", {type: "image/png"});

			fireEvent.change(screen.getByLabelText("Обрати фото"), {
				target: {files: [file]},
			});

			expect(container.querySelector('img[src="blob:preview"]')).not.toBeNull();
			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));
			await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
			expect(onSave).toHaveBeenCalledWith({avatarFile: file});
		});

		it("refuse a file that is not a picture and send nothing", () => {
			const onSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
			renderJournalist(onSave);

			fireEvent.change(screen.getByLabelText("Обрати фото"), {
				target: {
					files: [new File(["<svg/>"], "x.svg", {type: "image/svg+xml"})],
				},
			});

			expect(screen.getByRole("alert")).toHaveTextContent(
				"Дозволені лише зображення JPEG, PNG або WebP.",
			);
			fireEvent.click(screen.getByRole("button", {name: /зберегти/i}));
			expect(onSave).not.toHaveBeenCalled();
		});
	});
});
