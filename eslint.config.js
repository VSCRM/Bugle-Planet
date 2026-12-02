import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import {defineConfig, globalIgnores} from "eslint/config";

export default defineConfig([
	globalIgnores(["dist", "coverage"]),
	{
		files: ["**/*.{ts,tsx}"],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommended,
			reactHooks.configs.flat.recommended,
			reactRefresh.configs.vite,
		],
		languageOptions: {globals: globals.browser},
		rules: {
			// `const {title: _title, ...rest} = obj` is the idiomatic way to omit a key
			"@typescript-eslint/no-unused-vars": [
				"error",
				{
					ignoreRestSiblings: true,
					varsIgnorePattern: "^_",
					argsIgnorePattern: "^_",
				},
			],
		},
	},
	{
		// These files export a hook / helpers next to a component on purpose
		files: ["src/i18n/LocaleContext.tsx", "src/tests/testHelpers.tsx"],
		rules: {"react-refresh/only-export-components": "off"},
	},
	{
		// Config and plain scripts
		files: ["**/*.{js,jsx}"],
		extends: [js.configs.recommended],
		languageOptions: {globals: {...globals.browser, ...globals.node}},
	},
]);
