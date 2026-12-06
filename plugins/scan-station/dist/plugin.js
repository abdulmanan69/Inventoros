var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: ee, camelize: te, capitalize: ne, cloneVNode: re, compatUtils: ie, compile: ae, computed: oe, createApp: se, createBlock: ce, createCommentVNode: S, createElementBlock: C, createElementVNode: w, createHydrationRenderer: le, createPropsRestProxy: ue, createRenderer: de, createSSRApp: fe, createSlots: pe, createStaticVNode: me, createTextVNode: T, createVNode: E, customRef: he, defineAsyncComponent: ge, defineComponent: _e, defineCustomElement: ve, defineEmits: ye, defineExpose: be, defineModel: xe, defineOptions: Se, defineProps: Ce, defineSSRCustomElement: we, defineSlots: Te, devtools: Ee, effect: De, effectScope: Oe, getCurrentInstance: ke, getCurrentScope: Ae, getCurrentWatcher: je, getTransitionRawChildren: Me, guardReactiveProps: Ne, h: Pe, handleError: Fe, hasInjectionContext: Ie, hydrate: Le, hydrateOnIdle: Re, hydrateOnInteraction: ze, hydrateOnMediaQuery: Be, hydrateOnVisible: Ve, initCustomFormatter: He, initDirectivesForSSR: Ue, inject: We, isMemoSame: Ge, isProxy: Ke, isReactive: qe, isReadonly: Je, isRef: Ye, isRuntimeOnly: Xe, isShallow: Ze, isVNode: Qe, markRaw: $e, mergeDefaults: et, mergeModels: tt, mergeProps: nt, nextTick: D, nodeOps: rt, normalizeClass: O, normalizeProps: it, normalizeStyle: at, onActivated: ot, onBeforeMount: st, onBeforeUnmount: k, onBeforeUpdate: ct, onDeactivated: lt, onErrorCaptured: ut, onMounted: A, onRenderTracked: dt, onRenderTriggered: ft, onScopeDispose: pt, onServerPrefetch: mt, onUnmounted: ht, onUpdated: gt, onWatcherCleanup: _t, openBlock: j, patchProp: vt, popScopeId: yt, provide: bt, proxyRefs: xt, pushScopeId: St, queuePostFlushCb: Ct, reactive: wt, readonly: Tt, ref: M, registerRuntimeCompiler: Et, render: Dt, renderList: N, renderSlot: Ot, resolveComponent: kt, resolveDirective: At, resolveDynamicComponent: jt, resolveFilter: Mt, resolveTransitionHooks: Nt, setBlockTracking: Pt, setDevtoolsHook: Ft, setTransitionHooks: It, shallowReactive: Lt, shallowReadonly: Rt, shallowRef: zt, ssrContextKey: Bt, ssrUtils: Vt, stop: Ht, toDisplayString: P, toHandlerKey: Ut, toHandlers: Wt, toRaw: Gt, toRef: Kt, toRefs: qt, toValue: Jt, transformVNodeArgs: Yt, triggerRef: Xt, unref: F, useAttrs: Zt, useCssModule: Qt, useCssVars: $t, useHost: en, useId: tn, useModel: nn, useSSRContext: rn, useShadowRoot: an, useSlots: on, useTemplateRef: sn, useTransitionState: cn, vModelCheckbox: ln, vModelDynamic: un, vModelRadio: dn, vModelSelect: fn, vModelText: I, vShow: pn, version: mn, warn: hn, watch: gn, watchEffect: _n, watchPostEffect: vn, watchSyncEffect: yn, withAsyncContext: bn, withCtx: L, withDefaults: xn, withDirectives: R, withKeys: z, withMemo: Sn, withModifiers: B, withScopeId: Cn } = window.Inventoros.Vue, V = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, H = { class: "ss" }, U = { class: "ss-grid" }, W = { class: "ss-card" }, G = {
	class: "ss-label",
	for: "ss-scan"
}, K = { class: "ss-scanrow" }, q = ["placeholder"], J = ["title", "aria-label"], Y = {
	class: "ss-card ss-result",
	"aria-live": "polite"
}, X = {
	key: 0,
	class: "ss-muted"
}, Z = {
	key: 1,
	class: "ss-bad",
	role: "alert"
}, Q = {
	key: 2,
	class: "ss-idle"
}, wn = { class: "ss-idle-title" }, Tn = { class: "ss-muted" }, En = {
	key: 3,
	class: "ss-bad ss-big",
	role: "alert"
}, Dn = { class: "ss-kind" }, On = { class: "ss-name" }, kn = {
	key: 0,
	class: "ss-variant"
}, An = { class: "ss-facts" }, jn = { class: "ss-onhand" }, Mn = {
	key: 0,
	class: "ss-note"
}, Nn = { class: "ss-sub" }, Pn = {
	key: 1,
	class: "ss-rows"
}, Fn = { key: 0 }, In = { class: "ss-qty" }, Ln = {
	key: 2,
	class: "ss-muted"
}, Rn = ["href"], zn = { class: "ss-kind" }, Bn = { class: "ss-name" }, $ = { class: "ss-facts" }, Vn = { key: 0 }, Hn = { class: "ss-sub" }, Un = {
	key: 0,
	class: "ss-rows"
}, Wn = { class: "ss-qty" }, Gn = {
	key: 1,
	class: "ss-muted"
}, Kn = { class: "ss-card" }, qn = { class: "ss-sub ss-sub-first" }, Jn = {
	key: 0,
	class: "ss-muted"
}, Yn = {
	key: 1,
	class: "ss-history"
}, Xn = ["onClick"], Zn = { class: "ss-history-text" }, Qn = /*#__PURE__*/ V({
	__name: "Station",
	props: {
		title: {
			type: String,
			default: ""
		},
		lookupUrl: {
			type: String,
			required: !0
		}
	},
	setup(e) {
		let { layouts: { AppLayout: t }, ui: { PageHeader: n, BarcodeScannerModal: r }, Inertia: { Head: i } } = window.Inventoros, a = window.Inventoros.plugin("scan-station"), o = (e, t) => a.i18n.t(e, t), c = e, l = M(""), u = M(null), d = M(!1), f = M(null), p = M(""), m = M([]), h = M(!1), g = () => D(() => u.value?.focus()), _ = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || ""), v = async (e = l.value) => {
			let t = String(e || "").trim();
			if (t && !d.value) {
				d.value = !0, p.value = "", l.value = "";
				try {
					let e = _(), n = await fetch(c.lookupUrl, {
						method: "POST",
						credentials: "same-origin",
						headers: {
							"Content-Type": "application/json",
							Accept: "application/json",
							"X-Requested-With": "XMLHttpRequest",
							"X-XSRF-TOKEN": e,
							"X-CSRF-TOKEN": e
						},
						body: JSON.stringify({ code: t })
					});
					if (!n.ok) throw Error(String(n.status));
					let r = await n.json();
					f.value = r, m.value = [{
						code: t,
						found: r.found,
						label: r.found ? r.type === "product" ? r.product.name : r.location.name : "",
						at: (/* @__PURE__ */ new Date()).toLocaleTimeString()
					}, ...m.value].slice(0, 12);
				} catch {
					f.value = null, p.value = o("failed");
				} finally {
					d.value = !1, g();
				}
			}
		}, y = () => {
			l.value = "", f.value = null, p.value = "", g();
		}, b = (e) => {
			h.value = !1, v(e);
		}, x = (e) => {
			if (e.key === "Escape") return y();
			let t = document.activeElement?.tagName;
			t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || u.value?.focus();
		};
		return A(() => {
			window.addEventListener("keydown", x), g();
		}), k(() => window.removeEventListener("keydown", x)), (e, a) => (j(), C(s, null, [E(F(i), { title: o("title") }, null, 8, ["title"]), E(F(t), null, {
			default: L(() => [w("div", H, [
				E(F(n), {
					title: o("title"),
					description: o("description")
				}, null, 8, ["title", "description"]),
				w("div", U, [w("section", null, [w("div", W, [w("label", G, P(o("scanLabel")), 1), w("div", K, [R(w("input", {
					id: "ss-scan",
					ref_key: "input",
					ref: u,
					"onUpdate:modelValue": a[0] ||= (e) => l.value = e,
					class: "ss-input",
					type: "text",
					autocomplete: "off",
					autocapitalize: "off",
					spellcheck: "false",
					enterkeyhint: "done",
					placeholder: o("scanPlaceholder"),
					onKeydown: a[1] ||= z(B((e) => v(), ["prevent"]), ["enter"])
				}, null, 40, q), [[I, l.value]]), w("button", {
					type: "button",
					class: "ss-camera",
					title: o("camera"),
					"aria-label": o("camera"),
					onClick: a[2] ||= (e) => h.value = !0
				}, [...a[4] ||= [w("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2",
					"stroke-linecap": "round",
					"stroke-linejoin": "round",
					"aria-hidden": "true"
				}, [w("path", { d: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" })], -1)]], 8, J)])]), w("div", Y, [d.value ? (j(), C("p", X, P(o("looking")), 1)) : p.value ? (j(), C("p", Z, P(p.value), 1)) : f.value ? f.value.found ? f.value.type === "product" ? (j(), C(s, { key: 4 }, [
					w("p", Dn, P(o("product")), 1),
					w("h2", On, [T(P(f.value.product.name), 1), f.value.product.variant ? (j(), C("span", kn, " / " + P(f.value.product.variant), 1)) : S("", !0)]),
					w("dl", An, [
						w("div", null, [w("dt", null, P(o("sku")), 1), w("dd", null, P(f.value.product.sku || "-"), 1)]),
						w("div", null, [w("dt", null, P(o("barcode")), 1), w("dd", null, P(f.value.product.barcode || "-"), 1)]),
						w("div", jn, [w("dt", null, P(o("onHand")), 1), w("dd", null, P(f.value.product.stock), 1)])
					]),
					f.value.product.has_variants ? (j(), C("p", Mn, P(o("hasVariants")), 1)) : S("", !0),
					w("h3", Nn, P(o("stockByLocation")), 1),
					f.value.locations.length ? (j(), C("ul", Pn, [(j(!0), C(s, null, N(f.value.locations, (e, t) => (j(), C("li", { key: t }, [w("span", null, [w("strong", null, P(e.code || e.name), 1), e.warehouse || e.code && e.name ? (j(), C("small", Fn, P([e.code ? e.name : null, e.warehouse].filter(Boolean).join(" / ")), 1)) : S("", !0)]), w("span", In, P(e.quantity), 1)]))), 128))])) : (j(), C("p", Ln, [T(P(o("noBins")) + " ", 1), f.value.default_location ? (j(), C(s, { key: 0 }, [T(P(o("defaultLocation", { name: f.value.default_location })), 1)], 64)) : S("", !0)])),
					w("a", {
						class: "ss-link",
						href: f.value.product.url
					}, P(o("openProduct")), 9, Rn)
				], 64)) : (j(), C(s, { key: 5 }, [
					w("p", zn, P(o("location")), 1),
					w("h2", Bn, P(f.value.location.code || f.value.location.name), 1),
					w("dl", $, [w("div", null, [w("dt", null, P(o("location")), 1), w("dd", null, P(f.value.location.name), 1)]), f.value.location.warehouse ? (j(), C("div", Vn, [w("dt", null, P(o("warehouse")), 1), w("dd", null, P(f.value.location.warehouse), 1)])) : S("", !0)]),
					w("h3", Hn, P(o("contents")), 1),
					f.value.contents.length ? (j(), C("ul", Un, [(j(!0), C(s, null, N(f.value.contents, (e, t) => (j(), C("li", { key: t }, [w("span", null, [w("strong", null, [T(P(e.name), 1), e.variant ? (j(), C(s, { key: 0 }, [T(" / " + P(e.variant), 1)], 64)) : S("", !0)]), w("small", null, P(e.sku), 1)]), w("span", Wn, P(e.quantity), 1)]))), 128))])) : (j(), C("p", Gn, P(o("empty")), 1))
				], 64)) : (j(), C("p", En, P(o("notFound", { code: f.value.code })), 1)) : (j(), C("div", Q, [w("p", wn, P(o("ready")), 1), w("p", Tn, P(o("readyHint")), 1)]))])]), w("aside", Kn, [w("h3", qn, P(o("history")), 1), m.value.length ? (j(), C("ul", Yn, [(j(!0), C(s, null, N(m.value, (e, t) => (j(), C("li", { key: t }, [w("button", {
					type: "button",
					onClick: (t) => v(e.code)
				}, [
					w("span", {
						class: O(e.found ? "ss-dot-ok" : "ss-dot-bad"),
						"aria-hidden": "true"
					}, null, 2),
					w("span", Zn, [w("strong", null, P(e.code), 1), w("small", null, P(e.label || o("notFound", { code: e.code })), 1)]),
					w("time", null, P(e.at), 1)
				], 8, Xn)]))), 128))])) : (j(), C("p", Jn, P(o("noHistory")), 1))])]),
				E(F(r), {
					show: h.value,
					raw: "",
					onCodeScanned: b,
					onClose: a[3] ||= (e) => h.value = !1
				}, null, 8, ["show"])
			])]),
			_: 1
		})], 64));
	}
}, [["__scopeId", "data-v-2320ca45"]]), $n = {
	title: "Scan station",
	description: "Scan a product or a location. Enter confirms, Esc clears.",
	scanLabel: "Scan or type a code",
	scanPlaceholder: "Scan...",
	camera: "Scan with camera",
	looking: "Looking up...",
	ready: "Ready to scan",
	readyHint: "Scan a product barcode, a SKU or a location label.",
	notFound: "Nothing found for \"{code}\"",
	failed: "The lookup failed. Check the connection and scan again.",
	product: "Product",
	location: "Location",
	sku: "SKU",
	barcode: "Barcode",
	onHand: "On hand",
	stockByLocation: "Stock by location",
	noBins: "Not put in bins yet.",
	defaultLocation: "Assigned location: {name}",
	hasVariants: "This product is sold by variant. Scan a variant's barcode for its stock.",
	contents: "What this location holds",
	empty: "This location is empty.",
	warehouse: "Warehouse",
	quantity: "Qty",
	openProduct: "Open product",
	history: "Recent scans",
	noHistory: "Nothing scanned yet."
};
// plugins/scan-station/ui/src/main.js
function er(e) {
	e.i18n.addMessages("en", $n), e.registerPage("Station", Qn);
}
export { er as default };
