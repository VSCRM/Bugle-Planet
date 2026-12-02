/**
 * Picture upload for journalists (article pictures and profile photos).
 *
 * Both implementations first check and shrink the picture in the browser (see prepareImage).
 *  • Mock mode keeps the shrunken picture as a `data:` address: nothing is uploaded.
 *  • The real API sends it as multipart/form-data to `POST /images` and gets back the id and the
 *    public address of the stored picture. The server validates the file again.
 */
import config from "../config";
import {UploadedImageSchema} from "../schemas";
import type {UploadedImage} from "../schemas";
import {prepareImage} from "../utils/prepareImage";
import {api} from "./api";

export type ImageKind = "article" | "avatar";

/** Longer side in pixels: an article picture is wide, an avatar is a small square-ish photo. */
const MAX_SIDE: Record<ImageKind, number> = {article: 1280, avatar: 256};

export interface ImageService {
	upload(file: File, kind: ImageKind): Promise<UploadedImage>;
}

const mockImageService: ImageService = {
	async upload(file, kind) {
		const {dataUrl} = await prepareImage(file, {maxSide: MAX_SIDE[kind]});
		return {id: "inline", url: dataUrl};
	},
};

const apiImageService: ImageService = {
	async upload(file, kind) {
		const {blob} = await prepareImage(file, {maxSide: MAX_SIDE[kind]});
		const form = new FormData();
		form.append("file", blob, file.name);
		form.append("kind", kind);
		// The shared client sends JSON by default; for a FormData body this header must be overridden,
		// otherwise axios would turn the form into JSON. The browser then adds the multipart boundary.
		const {data} = await api.post<unknown>("/images", form, {
			headers: {"Content-Type": "multipart/form-data"},
		});
		return UploadedImageSchema.parse(data);
	},
};

export const imageService: ImageService = config.USE_MOCK
	? mockImageService
	: apiImageService;
