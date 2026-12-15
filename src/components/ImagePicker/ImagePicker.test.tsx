import {describe, it, expect, vi} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";
import {ImagePicker} from "./ImagePicker";

const props = {
	shape: "wide" as const,
	chooseLabel: "Choose",
	changeLabel: "Change",
	removeLabel: "Remove",
};

describe("ImagePicker", () => {
	it("offers to choose when there is no picture, and shows no preview", () => {
		const {container} = render(<ImagePicker {...props} onPick={vi.fn()} />);
		expect(screen.getByText("Choose")).toBeInTheDocument();
		expect(container.querySelector("img")).toBeNull();
		expect(
			screen.queryByRole("button", {name: "Remove"}),
		).not.toBeInTheDocument();
	});

	it("shows the preview and the change / remove buttons when there is a picture", () => {
		const onRemove = vi.fn();
		const {container} = render(
			<ImagePicker
				{...props}
				preview="data:image/png;base64,AAAA"
				onPick={vi.fn()}
				onRemove={onRemove}
			/>,
		);
		expect(container.querySelector("img")).toHaveAttribute(
			"src",
			"data:image/png;base64,AAAA",
		);
		expect(screen.getByText("Change")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", {name: "Remove"}));
		expect(onRemove).toHaveBeenCalledTimes(1);
	});

	it("passes the chosen file to onPick", () => {
		const onPick = vi.fn();
		render(<ImagePicker {...props} onPick={onPick} />);
		const file = new File(["x"], "photo.png", {type: "image/png"});

		fireEvent.change(screen.getByLabelText("Choose"), {
			target: {files: [file]},
		});

		expect(onPick).toHaveBeenCalledWith(file);
	});

	it("only offers the safe picture types to the file dialog", () => {
		render(<ImagePicker {...props} onPick={vi.fn()} />);
		expect(screen.getByLabelText("Choose")).toHaveAttribute(
			"accept",
			"image/jpeg,image/png,image/webp",
		);
	});

	it("shows an error message", () => {
		render(<ImagePicker {...props} error="Too big" onPick={vi.fn()} />);
		expect(screen.getByRole("alert")).toHaveTextContent("Too big");
	});

	it("is disabled while a picture is being uploaded", () => {
		render(<ImagePicker {...props} busy onPick={vi.fn()} />);
		expect(screen.getByLabelText("Choose")).toBeDisabled();
	});
});

describe("ImagePicker placeholder", () => {
	it("shows the placeholder of a news picture while none is chosen", () => {
		render(<ImagePicker {...props} onPick={vi.fn()} />);
		expect(screen.getByTestId("image-placeholder")).toBeInTheDocument();
	});

	it("shows no placeholder for an avatar, and none once a picture is chosen", () => {
		const {rerender} = render(
			<ImagePicker {...props} shape="round" onPick={vi.fn()} />,
		);
		expect(screen.queryByTestId("image-placeholder")).toBeNull();
		rerender(
			<ImagePicker
				{...props}
				preview="data:image/png;base64,AAAA"
				onPick={vi.fn()}
			/>,
		);
		expect(screen.queryByTestId("image-placeholder")).toBeNull();
	});
});
