import {describe, it, expect, vi} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";
import {ProfileInfo} from "./ProfileInfo";
import {LocaleWrapper, MOCK_USER} from "../../tests/testHelpers";

const renderInfo = (onEdit = vi.fn()) =>
	render(
		<LocaleWrapper>
			<ProfileInfo user={MOCK_USER} onEdit={onEdit} />
		</LocaleWrapper>,
	);

describe("ProfileInfo", () => {
	it("renders the user nickname", () => {
		renderInfo();
		expect(screen.getByText(MOCK_USER.nickname!)).toBeInTheDocument();
	});

	it("renders the user email with @ prefix", () => {
		renderInfo();
		expect(screen.getByText(`@${MOCK_USER.username}`)).toBeInTheDocument();
	});

	it("renders the avatar initial", () => {
		renderInfo();
		expect(screen.getByText("T")).toBeInTheDocument(); // 'Tester'[0]
	});

	it("calls onEdit when the edit button is clicked", () => {
		const onEdit = vi.fn();
		renderInfo(onEdit);
		fireEvent.click(screen.getByRole("button", {name: /редагувати/i}));
		expect(onEdit).toHaveBeenCalledTimes(1);
	});

	it("falls back to username initial when nickname is undefined", () => {
		render(
			<LocaleWrapper>
				<ProfileInfo user={{username: "alpha@x.com"}} onEdit={vi.fn()} />
			</LocaleWrapper>,
		);
		expect(screen.getByText("a")).toBeInTheDocument();
	});
	describe("journalist and admin", () => {
		const renderFor = (user: typeof MOCK_USER) =>
			render(
				<LocaleWrapper>
					<ProfileInfo user={user} onEdit={vi.fn()} />
				</LocaleWrapper>,
			);

		it("shows a journalist by the full name that is printed under their news", () => {
			renderFor({...MOCK_USER, role: "JOURNALIST", fullName: "Олена Петренко"});
			expect(
				screen.getByRole("heading", {name: "Олена Петренко"}),
			).toBeInTheDocument();
			expect(screen.getByText("Журналіст")).toBeInTheDocument();
		});

		it("shows the journalist's photo instead of the initial", () => {
			const {container} = renderFor({
				...MOCK_USER,
				role: "JOURNALIST",
				avatar: "https://x.test/o.jpg",
			});
			expect(
				container.querySelector('img[src="https://x.test/o.jpg"]'),
			).not.toBeNull();
			expect(screen.queryByText("T")).not.toBeInTheDocument();
		});

		it("falls back to the nickname when no full name is set", () => {
			renderFor({...MOCK_USER, role: "JOURNALIST"});
			expect(screen.getByRole("heading", {name: "Tester"})).toBeInTheDocument();
		});

		it("labels an administrator", () => {
			renderFor({...MOCK_USER, role: "ADMIN"});
			expect(screen.getByText("Адміністратор")).toBeInTheDocument();
		});

		it("shows no role label for an ordinary reader", () => {
			renderFor({...MOCK_USER, role: "USER"});
			expect(screen.queryByText("Читач")).not.toBeInTheDocument();
		});
	});
});
