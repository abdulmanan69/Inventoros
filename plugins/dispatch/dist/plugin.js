var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: ee, camelize: S, capitalize: C, cloneVNode: w, compatUtils: te, compile: ne, computed: T, createApp: re, createBlock: E, createCommentVNode: D, createElementBlock: O, createElementVNode: k, createHydrationRenderer: ie, createPropsRestProxy: ae, createRenderer: oe, createSSRApp: A, createSlots: se, createStaticVNode: ce, createTextVNode: j, createVNode: M, customRef: N, defineAsyncComponent: le, defineComponent: ue, defineCustomElement: de, defineEmits: P, defineExpose: fe, defineModel: pe, defineOptions: me, defineProps: he, defineSSRCustomElement: ge, defineSlots: _e, devtools: ve, effect: ye, effectScope: be, getCurrentInstance: xe, getCurrentScope: Se, getCurrentWatcher: Ce, getTransitionRawChildren: we, guardReactiveProps: Te, h: Ee, handleError: De, hasInjectionContext: Oe, hydrate: ke, hydrateOnIdle: Ae, hydrateOnInteraction: je, hydrateOnMediaQuery: Me, hydrateOnVisible: Ne, initCustomFormatter: Pe, initDirectivesForSSR: Fe, inject: Ie, isMemoSame: Le, isProxy: Re, isReactive: ze, isReadonly: Be, isRef: Ve, isRuntimeOnly: He, isShallow: Ue, isVNode: We, markRaw: Ge, mergeDefaults: Ke, mergeModels: qe, mergeProps: Je, nextTick: Ye, nodeOps: Xe, normalizeClass: F, normalizeProps: Ze, normalizeStyle: Qe, onActivated: $e, onBeforeMount: et, onBeforeUnmount: tt, onBeforeUpdate: nt, onDeactivated: rt, onErrorCaptured: it, onMounted: I, onRenderTracked: at, onRenderTriggered: ot, onScopeDispose: st, onServerPrefetch: ct, onUnmounted: lt, onUpdated: ut, onWatcherCleanup: dt, openBlock: L, patchProp: ft, popScopeId: pt, provide: mt, proxyRefs: ht, pushScopeId: gt, queuePostFlushCb: _t, reactive: R, readonly: vt, ref: z, registerRuntimeCompiler: yt, render: bt, renderList: B, renderSlot: xt, resolveComponent: St, resolveDirective: Ct, resolveDynamicComponent: wt, resolveFilter: Tt, resolveTransitionHooks: Et, setBlockTracking: Dt, setDevtoolsHook: Ot, setTransitionHooks: kt, shallowReactive: At, shallowReadonly: jt, shallowRef: Mt, ssrContextKey: Nt, ssrUtils: Pt, stop: Ft, toDisplayString: V, toHandlerKey: It, toHandlers: Lt, toRaw: Rt, toRef: zt, toRefs: Bt, toValue: Vt, transformVNodeArgs: Ht, triggerRef: Ut, unref: H, useAttrs: Wt, useCssModule: Gt, useCssVars: Kt, useHost: qt, useId: Jt, useModel: Yt, useSSRContext: Xt, useShadowRoot: Zt, useSlots: Qt, useTemplateRef: $t, useTransitionState: en, vModelCheckbox: U, vModelDynamic: tn, vModelRadio: nn, vModelSelect: W, vModelText: G, vShow: rn, version: an, warn: on, watch: sn, watchEffect: cn, watchPostEffect: ln, watchSyncEffect: un, withAsyncContext: dn, withCtx: fn, withDefaults: pn, withDirectives: K, withKeys: mn, withMemo: hn, withModifiers: q, withScopeId: gn } = window.Inventoros.Vue, J = R({
	dataUrl: "",
	actionUrl: "",
	currency: "USD",
	organization: "",
	riders: [],
	vehicles: [],
	users: [],
	can: {
		manage: !1,
		deliver: !1
	},
	accounts: !1,
	today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
	ready: !1
}), _n = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function Y(e, t, n) {
	try {
		let r = _n(), i = await fetch(t, {
			method: e,
			credentials: "same-origin",
			headers: {
				Accept: "application/json",
				"X-Requested-With": "XMLHttpRequest",
				...n ? { "Content-Type": "application/json" } : {},
				...e === "GET" ? {} : {
					"X-CSRF-TOKEN": r,
					"X-XSRF-TOKEN": r
				}
			},
			body: n ? JSON.stringify(n) : void 0
		}), a = await i.json().catch(() => null);
		if (!i.ok) {
			let e = a?.errors ? Object.values(a.errors)[0]?.[0] : null, t = i.status === 403 ? "You do not have permission to do this." : "That did not go through. Check the connection and try again.";
			return {
				ok: !1,
				error: e || a?.message || t
			};
		}
		return {
			ok: !0,
			data: a
		};
	} catch {
		return {
			ok: !1,
			error: "That did not go through. Check the connection and try again."
		};
	}
}
function X(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return Y("GET", `${J.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function Z(e, t = {}) {
	return Y("POST", `${J.actionUrl}/${e}`, t);
}
async function vn() {
	let e = await X("boot");
	return e.ok && (J.riders = e.data.riders, J.vehicles = e.data.vehicles, J.users = e.data.users || [], J.can = e.data.can, J.accounts = !!e.data.accounts, J.today = e.data.today, J.ready = !0), e;
}
function Q(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: J.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
var yn = {
	open: "Loading",
	out: "Out for delivery",
	settled: "Settled",
	cancelled: "Cancelled"
}, bn = {
	open: "dsp-badge-open",
	out: "dsp-badge-out",
	settled: "dsp-badge-good",
	cancelled: "dsp-badge-bad"
}, xn = {
	pending: "To deliver",
	delivered: "Delivered",
	failed: "Not delivered",
	returned: "Returned"
}, Sn = {
	pending: "dsp-badge-out",
	delivered: "dsp-badge-good",
	failed: "dsp-badge-bad",
	returned: "dsp-badge-bad"
};
function $(e, t = { danger: !0 }) {
	let n = window.Inventoros?.dialogs;
	return n ? n.confirm(e, t) : Promise.resolve(window.confirm(e));
}
// plugins/dispatch/ui/src/views/Runs.vue
var Cn = {
	class: "dsp-row dsp-noprint",
	style: {
		margin: "16px 0",
		"justify-content": "space-between"
	}
}, wn = {
	class: "dsp-field",
	style: { "min-width": "180px" }
}, Tn = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, En = {
	key: 1,
	class: "dsp-card"
}, Dn = {
	key: 2,
	class: "dsp-card"
}, On = {
	key: 0,
	class: "dsp-muted"
}, kn = {
	key: 1,
	class: "dsp-muted"
}, An = {
	key: 2,
	class: "dsp-table-wrap"
}, jn = { class: "dsp-table" }, Mn = ["onClick"], Nn = { class: "dsp-num" }, Pn = { class: "dsp-num" }, Fn = { class: "dsp-num" }, In = {
	__name: "Runs",
	emits: [
		"open",
		"new",
		"riders"
	],
	setup(e, { emit: t }) {
		let n = t, r = z("active"), i = z([]), a = z(""), o = z(!0);
		async function c() {
			o.value = !0, a.value = "";
			let e = await X("runs", { status: r.value });
			o.value = !1, e.ok ? i.value = e.data.runs : a.value = e.error;
		}
		let l = () => J.riders.filter((e) => e.is_active).length;
		return sn(r, c), I(c), (e, t) => (L(), O("div", null, [
			k("div", Cn, [k("label", wn, [t[4] ||= k("span", null, "Show", -1), K(k("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				k("option", { value: "active" }, "Loading and out for delivery", -1),
				k("option", { value: "settled" }, "Settled", -1),
				k("option", { value: "all" }, "All runs", -1)
			]], 512), [[W, r.value]])]), H(J).can.manage && l() ? (L(), O("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : D("", !0)]),
			a.value ? (L(), O("p", Tn, V(a.value), 1)) : D("", !0),
			H(J).can.manage && !l() ? (L(), O("div", En, [
				t[5] ||= k("h2", null, "Add a rider first", -1),
				t[6] ||= k("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (L(), O("div", Dn, [o.value ? (L(), O("p", On, "Loading...")) : i.value.length ? (L(), O("div", An, [k("table", jn, [t[7] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Run"),
				k("th", null, "Date"),
				k("th", null, "Rider"),
				k("th", null, "Vehicle"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Stops"),
				k("th", { class: "dsp-num" }, "Left"),
				k("th", { class: "dsp-num" }, "Cash collected")
			])], -1), k("tbody", null, [(L(!0), O(s, null, B(i.value, (e) => (L(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, V(e.number), 9, Mn)]),
				k("td", null, V(e.date), 1),
				k("td", null, V(e.rider), 1),
				k("td", null, V(e.vehicle || ""), 1),
				k("td", null, [k("span", { class: F(["dsp-badge", H(bn)[e.status]]) }, V(H(yn)[e.status]), 3)]),
				k("td", Nn, V(e.stops), 1),
				k("td", Pn, V(e.pending), 1),
				k("td", Fn, V(H(Q)(e.collected)), 1)
			]))), 128))])])])) : (L(), O("p", kn, V(H(J).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
		]));
	}
}, Ln = { class: "dsp-head" }, Rn = {
	key: 0,
	class: "dsp-grid"
}, zn = { class: "dsp-field" }, Bn = { class: "dsp-field" }, Vn = ["value"], Hn = { class: "dsp-field" }, Un = ["value"], Wn = { class: "dsp-field" }, Gn = {
	key: 1,
	class: "dsp-muted"
}, Kn = {
	key: 2,
	class: "dsp-muted"
}, qn = {
	class: "dsp-field",
	style: {
		"max-width": "360px",
		"margin-bottom": "12px"
	}
}, Jn = { class: "dsp-table-wrap" }, Yn = { class: "dsp-table" }, Xn = ["checked"], Zn = ["value", "aria-label"], Qn = {
	key: 0,
	class: "dsp-muted dsp-small"
}, $n = { class: "dsp-num" }, er = { class: "dsp-num" }, tr = {
	key: 4,
	class: "dsp-message dsp-message-bad"
}, nr = {
	class: "dsp-row",
	style: {
		"margin-top": "16px",
		"justify-content": "space-between"
	}
}, rr = ["disabled"], ir = {
	__name: "RunForm",
	props: { runId: {
		type: Number,
		default: null
	} },
	emits: [
		"saved",
		"cancel",
		"riders"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = T(() => J.riders.filter((e) => e.is_active)), a = T(() => J.vehicles.filter((e) => e.is_active)), o = R({
			date: J.today,
			rider_id: i.value[0]?.id ?? null,
			vehicle_id: null,
			notes: ""
		}), c = z([]), l = z([]), u = z(""), d = z(""), f = z(!0), p = z(!1), m = T(() => {
			let e = u.value.trim().toLowerCase();
			return e ? c.value.filter((t) => `${t.number} ${t.customer || ""} ${t.address || ""}`.toLowerCase().includes(e)) : c.value;
		}), h = T(() => c.value.filter((e) => l.value.includes(e.id))), g = T(() => h.value.reduce((e, t) => e + Number(t.due || 0), 0)), _ = T(() => m.value.length > 0 && m.value.every((e) => l.value.includes(e.id)));
		function v() {
			let e = m.value.map((e) => e.id);
			l.value = _.value ? l.value.filter((t) => !e.includes(t)) : [.../* @__PURE__ */ new Set([...l.value, ...e])];
		}
		async function y() {
			let e = await X("orders");
			f.value = !1, e.ok ? c.value = e.data.orders : d.value = e.error;
		}
		async function b() {
			d.value = "", p.value = !0;
			let e = n.runId ? await Z(`runs/${n.runId}/orders`, { order_ids: l.value }) : await Z("runs", {
				date: o.date,
				rider_id: o.rider_id,
				vehicle_id: o.vehicle_id || null,
				notes: o.notes || null,
				order_ids: l.value
			});
			p.value = !1, e.ok ? r("saved", e.data.run.id) : d.value = e.error;
		}
		return I(y), (t, n) => (L(), O("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: q(b, ["prevent"])
		}, [
			k("div", Ln, [k("h2", null, V(e.runId ? "Add orders to the run" : "New run"), 1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? D("", !0) : (L(), O("div", Rn, [
				k("label", zn, [n[7] ||= k("span", null, "Date", -1), K(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[G, o.date]])]),
				k("label", Bn, [n[8] ||= k("span", null, "Rider", -1), K(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(L(!0), O(s, null, B(i.value, (e) => (L(), O("option", {
					key: e.id,
					value: e.id
				}, V(e.name), 9, Vn))), 128))], 512), [[W, o.rider_id]])]),
				k("label", Hn, [n[10] ||= k("span", null, "Vehicle (optional)", -1), K(k("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= k("option", { value: null }, "None", -1), (L(!0), O(s, null, B(a.value, (e) => (L(), O("option", {
					key: e.id,
					value: e.id
				}, V(e.name) + V(e.plate ? ` (${e.plate})` : ""), 9, Un))), 128))], 512), [[W, o.vehicle_id]])]),
				k("label", Wn, [n[11] ||= k("span", null, "Note (optional)", -1), K(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[G, o.notes]])])
			])),
			n[19] ||= k("h3", null, "Orders to send", -1),
			f.value ? (L(), O("p", Gn, "Loading...")) : c.value.length ? (L(), O(s, { key: 3 }, [k("label", qn, [n[12] ||= k("span", null, "Find an order", -1), K(k("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[G, u.value]])]), k("div", Jn, [k("table", Yn, [k("thead", null, [k("tr", null, [
				k("th", null, [k("input", {
					type: "checkbox",
					class: "dsp-check",
					checked: _.value,
					"aria-label": "Select all shown orders",
					onChange: v
				}, null, 40, Xn)]),
				n[13] ||= k("th", null, "Order", -1),
				n[14] ||= k("th", null, "Customer", -1),
				n[15] ||= k("th", null, "Address", -1),
				n[16] ||= k("th", null, "Status", -1),
				n[17] ||= k("th", { class: "dsp-num" }, "Items", -1),
				n[18] ||= k("th", { class: "dsp-num" }, "To collect", -1)
			])]), k("tbody", null, [(L(!0), O(s, null, B(m.value, (e) => (L(), O("tr", { key: e.id }, [
				k("td", null, [K(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, Zn), [[U, l.value]])]),
				k("td", null, V(e.number), 1),
				k("td", null, [j(V(e.customer), 1), e.phone ? (L(), O("div", Qn, V(e.phone), 1)) : D("", !0)]),
				k("td", null, V(e.address || ""), 1),
				k("td", null, V(e.status), 1),
				k("td", $n, V(e.items_count), 1),
				k("td", er, V(H(Q)(e.due)), 1)
			]))), 128))])])])], 64)) : (L(), O("p", Kn, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (L(), O("p", tr, V(d.value), 1)) : D("", !0),
			k("div", nr, [k("span", null, V(l.value.length) + " selected, " + V(H(Q)(g.value)) + " to collect", 1), k("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, V(e.runId ? "Add to run" : "Create run"), 9, rr)])
		], 32));
	}
}, ar = { style: { "margin-top": "16px" } }, or = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, sr = {
	key: 1,
	class: "dsp-message dsp-message-ok dsp-noprint"
}, cr = {
	key: 2,
	class: "dsp-muted"
}, lr = {
	class: "dsp-head dsp-noprint",
	style: { "margin-top": "12px" }
}, ur = { style: {
	margin: "0",
	"font-size": "18px"
} }, dr = { class: "dsp-row" }, fr = ["disabled"], pr = ["disabled"], mr = ["disabled"], hr = ["disabled"], gr = ["disabled", "title"], _r = { class: "dsp-tiles dsp-noprint" }, vr = { class: "dsp-tile" }, yr = { class: "dsp-tile" }, br = { class: "dsp-tile" }, xr = { class: "dsp-tile" }, Sr = { key: 0 }, Cr = {
	key: 0,
	class: "dsp-tile"
}, wr = {
	key: 0,
	class: "dsp-neg"
}, Tr = { key: 1 }, Er = {
	key: 0,
	class: "dsp-muted dsp-noprint",
	style: { "margin-top": "12px" }
}, Dr = {
	key: 1,
	class: "dsp-muted",
	style: { "margin-top": "12px" }
}, Or = { class: "dsp-head" }, kr = { key: 0 }, Ar = { key: 1 }, jr = {
	key: 2,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Mr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Nr = { class: "dsp-field" }, Pr = ["value"], Fr = { class: "dsp-field" }, Ir = ["value"], Lr = ["disabled"], Rr = { class: "dsp-head" }, zr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Br = { class: "dsp-field" }, Vr = { class: "dsp-field" }, Hr = ["required"], Ur = {
	key: 0,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Wr = ["disabled"], Gr = {
	class: "dsp-stops dsp-noprint",
	style: { "margin-top": "16px" }
}, Kr = {
	key: 0,
	class: "dsp-muted"
}, qr = { class: "dsp-stop-top" }, Jr = ["href"], Yr = {
	key: 0,
	class: "dsp-muted"
}, Xr = {
	key: 1,
	class: "dsp-row",
	style: {
		gap: "14px",
		"margin-top": "4px"
	}
}, Zr = ["href"], Qr = ["href"], $r = ["href"], ei = { class: "dsp-muted dsp-small" }, ti = {
	key: 2,
	class: "dsp-due"
}, ni = {
	key: 3,
	class: "dsp-due"
}, ri = {
	key: 4,
	class: "dsp-neg"
}, ii = {
	key: 5,
	class: "dsp-muted"
}, ai = {
	key: 6,
	class: "dsp-muted"
}, oi = {
	key: 7,
	class: "dsp-small"
}, si = ["href"], ci = { class: "dsp-grid" }, li = {
	key: 0,
	class: "dsp-field"
}, ui = {
	key: 1,
	class: "dsp-field"
}, di = ["value"], fi = {
	key: 2,
	class: "dsp-field"
}, pi = {
	key: 3,
	class: "dsp-field"
}, mi = { class: "dsp-field" }, hi = ["required"], gi = {
	class: "dsp-check",
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, _i = {
	key: 0,
	style: { "margin-top": "8px" }
}, vi = {
	class: "dsp-grid",
	style: { "margin-top": "8px" }
}, yi = ["onUpdate:modelValue", "max"], bi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, xi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Si = { class: "dsp-stop-actions" }, Ci = ["disabled"], wi = { class: "dsp-grid" }, Ti = { class: "dsp-field" }, Ei = { class: "dsp-field" }, Di = ["value"], Oi = {
	key: 0,
	class: "dsp-field"
}, ki = { class: "dsp-field" }, Ai = { class: "dsp-stop-actions" }, ji = ["disabled"], Mi = {
	key: 10,
	class: "dsp-stop-actions"
}, Ni = ["onClick"], Pi = ["onClick"], Fi = ["onClick"], Ii = [
	"disabled",
	"aria-label",
	"onClick"
], Li = [
	"disabled",
	"aria-label",
	"onClick"
], Ri = {
	key: 11,
	class: "dsp-stop-actions"
}, zi = ["disabled", "onClick"], Bi = [
	"disabled",
	"aria-label",
	"onClick"
], Vi = [
	"disabled",
	"aria-label",
	"onClick"
], Hi = {
	key: 12,
	class: "dsp-stop-actions"
}, Ui = ["disabled", "onClick"], Wi = {
	key: 13,
	class: "dsp-stop-actions"
}, Gi = ["disabled", "onClick"], Ki = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, qi = { key: 0 }, Ji = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, Yi = { class: "dsp-table" }, Xi = {
	key: 0,
	class: "dsp-small"
}, Zi = { class: "dsp-num" }, Qi = { colspan: "5" }, $i = { class: "dsp-num" }, ea = {
	__name: "RunDetail",
	props: { id: {
		type: Number,
		required: !0
	} },
	emits: ["back"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = z(null), a = z([]), o = z(""), c = z(""), l = z(!1), u = z(!1), d = R({
			id: null,
			status: "delivered",
			collected: "",
			method: "cash",
			reference: "",
			note: "",
			received_by: "",
			partial: !1,
			refused: {}
		}), f = R({
			open: !1,
			cash_handed: "",
			note: ""
		}), p = R({
			id: null,
			collected: "",
			method: "cash",
			reference: "",
			note: ""
		}), m = R({
			open: !1,
			rider_id: "",
			vehicle_id: ""
		}), h = {
			cash: "Cash",
			bank_transfer: "Bank transfer",
			cheque: "Cheque"
		}, g = T(() => J.can.manage), _ = T(() => i.value?.status === "out" && (J.can.manage || J.can.deliver)), v = T(() => Number(f.cash_handed || 0) - Number(i.value?.cash || 0)), y = T(() => Number(i.value?.collected || 0) - Number(i.value?.cash || 0)), b = T(() => i.value?.status === "out" && i.value.pending === i.value.stops), x = T(() => J.riders.filter((e) => e.is_active && e.id !== i.value?.rider_id)), ee = T(() => J.vehicles.filter((e) => e.is_active));
		function S(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function C() {
			let e = await X(`runs/${n.id}`);
			e.ok ? S(e.data) : o.value = e.error;
		}
		async function w(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await Z(e, t);
			return u.value = !1, r.ok ? (S(r.data), c.value = typeof n == "function" ? n(r.data) : n, !0) : (o.value = r.error, !1);
		}
		async function te() {
			await $(`Send ${i.value.number} out? Its ${i.value.stops} order(s) will be marked shipped.`, { danger: !1 }) && await w(`runs/${n.id}/dispatch`, {}, "The run is out for delivery.");
		}
		async function ne() {
			await $(`Cancel ${i.value.number}? Its orders go back to the waiting list.`) && await w(`runs/${n.id}/cancel`, {}, "Run cancelled.");
		}
		async function re() {
			await $(`Call ${i.value.number} back? It returns to loading, where you can change its orders or cancel it. The orders stay marked shipped.`, { danger: !1 }) && await w(`runs/${n.id}/recall`, {}, "The run is back in loading.");
		}
		function ie() {
			o.value = "", c.value = "", Object.assign(m, {
				open: !0,
				rider_id: "",
				vehicle_id: i.value.vehicle_id || ""
			});
		}
		async function ae() {
			await w(`runs/${n.id}/handover`, {
				rider_id: m.rider_id,
				vehicle_id: m.vehicle_id || null
			}, (e) => e.moved ? `${e.moved.stops} stop(s) moved to new run ${e.moved.number} for ${e.moved.rider}. Settle this run with ${i.value.rider} for the stops already done.` : `The run now belongs to ${i.value.rider}.`) && (m.open = !1);
		}
		async function oe(e) {
			await $(`Take order ${e.order?.number} off this run?`) && await w(`stops/${e.id}/remove`, {}, "Order taken off the run.");
		}
		function A(e, t) {
			o.value = "", c.value = "", Object.assign(d, {
				id: e.id,
				status: t,
				collected: t === "delivered" ? String(Number(e.order?.due || 0)) : "",
				method: "cash",
				reference: "",
				note: "",
				received_by: "",
				partial: !1,
				refused: {}
			});
		}
		function se() {
			return new Promise((e) => {
				if (!navigator.geolocation) {
					e(null);
					return;
				}
				let t = setTimeout(() => e(null), 5e3);
				navigator.geolocation.getCurrentPosition((n) => {
					clearTimeout(t), e({
						lat: n.coords.latitude,
						lng: n.coords.longitude
					});
				}, () => {
					clearTimeout(t), e(null);
				}, {
					enableHighAccuracy: !0,
					timeout: 4500,
					maximumAge: 6e4
				});
			});
		}
		let ce = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e)}`, M = (e) => `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;
		function N(e) {
			let t = String(e || "").replace(/\D/g, "");
			return t.length < 9 ? "" : t.startsWith("00") ? t.slice(2) : t.startsWith("0") ? `92${t.slice(1)}` : t;
		}
		let le = (e, t) => `https://wa.me/${N(e)}?text=${encodeURIComponent(t)}`;
		function ue(e) {
			let t = Number(e.order?.due || 0);
			return `Assalam o Alaikum. Your order ${e.order?.number} from ${J.organization} is on the way with our rider ${i.value.rider}.` + (t > 0 ? ` Amount to pay: ${Q(t)}.` : "");
		}
		function de(e) {
			let t = [`${J.organization}: delivery receipt`, `Order ${e.order?.number}, delivered ${String(e.done_at || "").slice(0, 10)}`];
			return (e.order?.items || []).forEach((e) => t.push(`${e.quantity} x ${e.name}`)), e.refused && t.push(`Not taken: ${e.refused}`), t.push(`Received: ${Q(e.collected)}${Number(e.collected) > 0 ? ` (${h[e.method] || e.method})` : ""}`), Number(e.order?.due || 0) > 0 && t.push(`Balance: ${Q(e.order.due)}`), e.received_by && t.push(`Received by: ${e.received_by}`), t.push("Thank you."), t.join("\n");
		}
		async function P(e, t) {
			await w(`stops/${e.id}/move`, { direction: t }, "");
		}
		async function fe() {
			u.value = !0;
			let e = await se();
			await w(`stops/${d.id}/result`, {
				status: d.status,
				received_by: d.status === "delivered" && d.received_by || null,
				lat: e?.lat ?? null,
				lng: e?.lng ?? null,
				collected: d.status === "delivered" ? d.collected === "" ? 0 : d.collected : null,
				method: d.status === "delivered" ? d.method : null,
				reference: d.status === "delivered" && d.method !== "cash" && d.reference || null,
				refused: d.status === "delivered" && d.partial ? Object.entries(d.refused).filter(([, e]) => Number(e) > 0).map(([e, t]) => ({
					order_item_id: Number(e),
					quantity: Number(t)
				})) : [],
				note: d.note || null
			}, d.status === "delivered" ? "Marked delivered." : "Marked. The order can go on another run.") && (d.id = null);
		}
		async function pe(e) {
			await w(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function me() {
			o.value = "", c.value = "", Object.assign(f, {
				open: !0,
				cash_handed: String(Number(i.value.cash || 0)),
				note: ""
			});
		}
		async function he() {
			await w(`runs/${n.id}/settle`, {
				cash_handed: f.cash_handed,
				note: f.note || null
			}, "Run settled.") && (f.open = !1, vn());
		}
		function ge(e) {
			o.value = "", c.value = "", d.id = null, Object.assign(p, {
				id: e.id,
				collected: String(Number(e.collected || 0)),
				method: e.method || "cash",
				reference: "",
				note: ""
			});
		}
		async function _e() {
			await w(`stops/${p.id}/correct`, {
				collected: p.collected === "" ? 0 : p.collected,
				method: p.method,
				reference: p.method === "cash" ? null : p.reference || null,
				note: p.note
			}, "Payment corrected. The order payment was replaced.") && (p.id = null);
		}
		function ve() {
			l.value = !1, c.value = "Orders added.", C();
		}
		let ye = () => window.print();
		return I(C), (e, t) => (L(), O("div", ar, [
			k("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (L(), O("p", or, V(o.value), 1)) : D("", !0),
			c.value ? (L(), O("p", sr, V(c.value), 1)) : D("", !0),
			!i.value && !o.value ? (L(), O("p", cr, "Loading...")) : D("", !0),
			i.value ? (L(), O(s, { key: 3 }, [l.value ? (L(), E(ir, {
				key: 0,
				"run-id": i.value.id,
				onSaved: ve,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (L(), O(s, { key: 1 }, [
				k("div", lr, [k("h2", ur, [j(V(i.value.number) + " ", 1), k("span", { class: F(["dsp-badge", H(bn)[i.value.status]]) }, V(H(yn)[i.value.status]), 3)]), k("div", dr, [
					k("button", {
						type: "button",
						class: "dsp-btn",
						onClick: ye
					}, "Print load sheet"),
					g.value && i.value.status === "open" ? (L(), O(s, { key: 0 }, [
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[2] ||= (e) => l.value = !0
						}, "Add orders"),
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-danger",
							disabled: u.value,
							onClick: ne
						}, "Cancel run", 8, fr),
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value || !i.value.stops,
							onClick: te
						}, "Send out", 8, pr)
					], 64)) : D("", !0),
					g.value && i.value.status === "out" && !f.open && !m.open ? (L(), O(s, { key: 1 }, [b.value ? (L(), O("button", {
						key: 0,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: re
					}, "Call back", 8, mr)) : D("", !0), i.value.pending > 0 ? (L(), O("button", {
						key: 1,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: ie
					}, "Hand over", 8, hr)) : D("", !0)], 64)) : D("", !0),
					g.value && i.value.status === "out" && !f.open ? (L(), O("button", {
						key: 2,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: me
					}, " Settle cash ", 8, gr)) : D("", !0)
				])]),
				k("div", _r, [
					k("div", vr, [
						t[21] ||= k("span", null, "Rider", -1),
						k("strong", null, V(i.value.rider), 1),
						k("small", null, V(i.value.vehicle || "No vehicle") + " · " + V(i.value.date), 1)
					]),
					k("div", yr, [
						t[22] ||= k("span", null, "Stops", -1),
						k("strong", null, V(i.value.stops), 1),
						k("small", null, V(i.value.delivered) + " delivered, " + V(i.value.failed + i.value.returned) + " not, " + V(i.value.pending) + " left", 1)
					]),
					k("div", br, [t[23] ||= k("span", null, "Still to collect", -1), k("strong", null, V(H(Q)(i.value.to_collect)), 1)]),
					k("div", xr, [
						t[24] ||= k("span", null, "Cash collected", -1),
						k("strong", null, V(H(Q)(i.value.cash)), 1),
						y.value > 0 ? (L(), O("small", Sr, "plus " + V(H(Q)(y.value)) + " by bank or cheque", 1)) : D("", !0)
					]),
					i.value.status === "settled" ? (L(), O("div", Cr, [
						t[25] ||= k("span", null, "Cash handed in", -1),
						k("strong", null, V(H(Q)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (L(), O("small", Tr, "Matches")) : (L(), O("small", wr, V(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + V(H(Q)(Math.abs(Number(i.value.difference)))), 1))
					])) : D("", !0)
				]),
				i.value.status === "out" && g.value && i.value.pending > 0 ? (L(), O("p", Er, " Mark all " + V(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : D("", !0),
				i.value.settle_note ? (L(), O("p", Dr, "Settlement note: " + V(i.value.settle_note), 1)) : D("", !0),
				m.open ? (L(), O("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: q(ae, ["prevent"])
				}, [
					k("div", Or, [k("h2", null, "Hand " + V(i.value.number) + " over to another rider", 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => m.open = !1
					}, "Cancel")]),
					b.value ? (L(), O("p", kr, "No stop is marked yet, so the whole run moves to the new rider.")) : (L(), O("p", Ar, V(i.value.rider) + " keeps this run with the " + V(i.value.stops - i.value.pending) + " stop(s) already marked, to settle that cash. The " + V(i.value.pending) + " stop(s) still to deliver move to a new run for the new rider. ", 1)),
					x.value.length ? D("", !0) : (L(), O("p", jr, "There is no other active rider. Add one under Riders and vehicles.")),
					k("div", Mr, [k("label", Nr, [t[27] ||= k("span", null, "New rider", -1), K(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => m.rider_id = e,
						class: "dsp-input",
						required: ""
					}, [t[26] ||= k("option", {
						value: "",
						disabled: ""
					}, "Choose a rider", -1), (L(!0), O(s, null, B(x.value, (e) => (L(), O("option", {
						key: e.id,
						value: e.id
					}, V(e.name), 9, Pr))), 128))], 512), [[W, m.rider_id]])]), k("label", Fr, [t[29] ||= k("span", null, "Vehicle", -1), K(k("select", {
						"onUpdate:modelValue": t[5] ||= (e) => m.vehicle_id = e,
						class: "dsp-input"
					}, [t[28] ||= k("option", { value: "" }, "No vehicle", -1), (L(!0), O(s, null, B(ee.value, (e) => (L(), O("option", {
						key: e.id,
						value: e.id
					}, V(e.name) + V(e.plate ? ` (${e.plate})` : ""), 9, Ir))), 128))], 512), [[W, m.vehicle_id]])])]),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value || !m.rider_id
					}, "Hand over", 8, Lr)
				], 32)) : D("", !0),
				f.open ? (L(), O("form", {
					key: 3,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: q(he, ["prevent"])
				}, [
					k("div", Rr, [k("h2", null, "Settle cash for " + V(i.value.number), 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[6] ||= (e) => f.open = !1
					}, "Cancel")]),
					k("p", null, [
						j(" The stops say " + V(i.value.rider) + " collected ", 1),
						k("strong", null, V(H(Q)(i.value.cash)), 1),
						t[30] ||= j(" in cash. ", -1),
						y.value > 0 ? (L(), O(s, { key: 0 }, [j("Another " + V(H(Q)(y.value)) + " was paid by bank transfer or cheque and is not counted here.", 1)], 64)) : D("", !0)
					]),
					k("div", zr, [k("label", Br, [t[31] ||= k("span", null, "Cash handed in", -1), K(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => f.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[G, f.cash_handed]])]), k("label", Vr, [k("span", null, "Note" + V(Math.abs(v.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), K(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => f.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(v.value) >= .005
					}, null, 8, Hr), [[G, f.note]])])]),
					Math.abs(v.value) >= .005 ? (L(), O("p", Ur, V(v.value < 0 ? "Short by" : "Over by") + " " + V(H(Q)(Math.abs(v.value))) + ". " + V(v.value < 0 ? `${i.value.rider} will owe this amount.` : `This amount will be owed to ${i.value.rider}.`) + " It goes on the rider's balance" + V(H(J).accounts ? " and is posted to Accounts (Employee advances)" : "") + ". ", 1)) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, Wr)
				], 32)) : D("", !0),
				k("div", Gr, [a.value.length ? D("", !0) : (L(), O("p", Kr, "This run has no orders.")), (L(!0), O(s, null, B(a.value, (e, n) => (L(), O("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					k("div", qr, [k("strong", null, V(n + 1) + ". " + V(e.order?.customer || "Order"), 1), k("span", { class: F(["dsp-badge", H(Sn)[e.status]]) }, V(H(xn)[e.status]), 3)]),
					k("p", null, [j(V(e.order?.number), 1), e.order?.phone ? (L(), O(s, { key: 0 }, [t[32] ||= j(" · ", -1), k("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, V(e.order.phone), 9, Jr)], 64)) : D("", !0)]),
					e.order?.address ? (L(), O("p", Yr, V(e.order.address), 1)) : D("", !0),
					e.order?.address || N(e.order?.phone) ? (L(), O("p", Xr, [
						e.order?.address ? (L(), O("a", {
							key: 0,
							href: ce(e.order.address),
							target: "_blank",
							rel: "noopener",
							class: "dsp-link"
						}, "Open in Maps", 8, Zr)) : D("", !0),
						e.status === "pending" && i.value.status === "out" && N(e.order?.phone) ? (L(), O("a", {
							key: 1,
							href: le(e.order.phone, ue(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-link"
						}, "WhatsApp: on the way", 8, Qr)) : D("", !0),
						e.status === "delivered" && N(e.order?.phone) ? (L(), O("a", {
							key: 2,
							href: le(e.order.phone, de(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-link"
						}, "WhatsApp: send receipt", 8, $r)) : D("", !0)
					])) : D("", !0),
					k("p", ei, [(L(!0), O(s, null, B(e.order?.items || [], (e, t) => (L(), O(s, { key: t }, [j(V(t ? ", " : "") + V(e.quantity) + " x " + V(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (L(), O("p", ti, "To collect: " + V(H(Q)(e.order?.due)), 1)) : e.status === "delivered" ? (L(), O("p", ni, [j(" Collected: " + V(H(Q)(e.collected)), 1), Number(e.collected) > 0 && e.method !== "cash" ? (L(), O(s, { key: 0 }, [j(" (" + V(h[e.method] || e.method) + ")", 1)], 64)) : D("", !0)])) : D("", !0),
					e.refused ? (L(), O("p", ri, "Not taken: " + V(e.refused) + ". A return is waiting under Returns.", 1)) : D("", !0),
					e.received_by ? (L(), O("p", ii, "Received by: " + V(e.received_by), 1)) : D("", !0),
					e.note ? (L(), O("p", ai, "Note: " + V(e.note), 1)) : D("", !0),
					e.lat !== null && e.lat !== void 0 ? (L(), O("p", oi, [k("a", {
						href: M(e),
						target: "_blank",
						rel: "noopener",
						class: "dsp-link"
					}, "Where it was marked", 8, si)])) : D("", !0),
					d.id === e.id ? (L(), O("form", {
						key: 8,
						style: { "margin-top": "12px" },
						onSubmit: q(fe, ["prevent"])
					}, [
						k("div", ci, [
							d.status === "delivered" ? (L(), O("label", li, [t[33] ||= k("span", null, "Amount collected", -1), K(k("input", {
								"onUpdate:modelValue": t[9] ||= (e) => d.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num"
							}, null, 512), [[G, d.collected]])])) : D("", !0),
							d.status === "delivered" ? (L(), O("label", ui, [t[34] ||= k("span", null, "Paid by", -1), K(k("select", {
								"onUpdate:modelValue": t[10] ||= (e) => d.method = e,
								class: "dsp-input"
							}, [(L(), O(s, null, B(h, (e, t) => k("option", {
								key: t,
								value: t
							}, V(e), 9, di)), 64))], 512), [[W, d.method]])])) : D("", !0),
							d.status === "delivered" && d.method !== "cash" ? (L(), O("label", fi, [k("span", null, V(d.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), K(k("input", {
								"onUpdate:modelValue": t[11] ||= (e) => d.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[G, d.reference]])])) : D("", !0),
							d.status === "delivered" ? (L(), O("label", pi, [t[35] ||= k("span", null, "Received by (name, optional)", -1), K(k("input", {
								"onUpdate:modelValue": t[12] ||= (e) => d.received_by = e,
								type: "text",
								class: "dsp-input",
								maxlength: "120",
								autocomplete: "off"
							}, null, 512), [[G, d.received_by]])])) : D("", !0),
							k("label", mi, [k("span", null, V(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), K(k("input", {
								"onUpdate:modelValue": t[13] ||= (e) => d.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: d.status !== "delivered"
							}, null, 8, hi), [[G, d.note]])])
						]),
						d.status === "delivered" ? (L(), O(s, { key: 0 }, [
							k("label", gi, [K(k("input", {
								"onUpdate:modelValue": t[14] ||= (e) => d.partial = e,
								type: "checkbox"
							}, null, 512), [[U, d.partial]]), t[36] ||= k("span", null, "The customer did not take everything", -1)]),
							d.partial ? (L(), O("div", _i, [t[37] ||= k("p", { class: "dsp-muted dsp-small" }, "How many of each were NOT taken? Change the amount collected to what was really paid.", -1), k("div", vi, [(L(!0), O(s, null, B(e.order?.items || [], (e) => (L(), O("label", {
								key: e.id,
								class: "dsp-field"
							}, [k("span", null, V(e.name) + " (of " + V(e.quantity) + ")", 1), K(k("input", {
								"onUpdate:modelValue": (t) => d.refused[e.id] = t,
								type: "number",
								min: "0",
								max: e.quantity,
								step: "1",
								inputmode: "numeric",
								class: "dsp-input dsp-num",
								placeholder: "0"
							}, null, 8, yi), [[G, d.refused[e.id]]])]))), 128))])])) : D("", !0),
							d.method === "cash" ? D("", !0) : (L(), O("p", bi, " This amount is recorded on the order but is not counted in the cash you hand in. "))
						], 64)) : D("", !0),
						d.status === "returned" ? (L(), O("p", xi, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : D("", !0),
						k("div", Si, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, V(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, Ci), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[15] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : p.id === e.id ? (L(), O("form", {
						key: 9,
						style: { "margin-top": "12px" },
						onSubmit: q(_e, ["prevent"])
					}, [
						k("div", wi, [
							k("label", Ti, [t[38] ||= k("span", null, "Amount really collected", -1), K(k("input", {
								"onUpdate:modelValue": t[16] ||= (e) => p.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num",
								required: ""
							}, null, 512), [[G, p.collected]])]),
							k("label", Ei, [t[39] ||= k("span", null, "Paid by", -1), K(k("select", {
								"onUpdate:modelValue": t[17] ||= (e) => p.method = e,
								class: "dsp-input"
							}, [(L(), O(s, null, B(h, (e, t) => k("option", {
								key: t,
								value: t
							}, V(e), 9, Di)), 64))], 512), [[W, p.method]])]),
							p.method === "cash" ? D("", !0) : (L(), O("label", Oi, [k("span", null, V(p.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), K(k("input", {
								"onUpdate:modelValue": t[18] ||= (e) => p.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[G, p.reference]])])),
							k("label", ki, [t[40] ||= k("span", null, "Why is it being corrected?", -1), K(k("input", {
								"onUpdate:modelValue": t[19] ||= (e) => p.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: ""
							}, null, 512), [[G, p.note]])])
						]),
						t[41] ||= k("p", {
							class: "dsp-muted dsp-small",
							style: { "margin-top": "8px" }
						}, " The payment recorded on the order is voided and the right amount is recorded in its place. ", -1),
						k("div", Ai, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, "Save correction", 8, ji), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[20] ||= (e) => p.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && _.value ? (L(), O("div", Mi, [
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => A(e, "delivered")
						}, "Delivered", 8, Ni),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "failed")
						}, "Not delivered", 8, Pi),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "returned")
						}, "Returned", 8, Fi),
						n > 0 ? (L(), O("button", {
							key: 0,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} up`,
							title: "Move up",
							onClick: (t) => P(e, "up")
						}, "↑", 8, Ii)) : D("", !0),
						n < a.value.length - 1 ? (L(), O("button", {
							key: 1,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} down`,
							title: "Move down",
							onClick: (t) => P(e, "down")
						}, "↓", 8, Li)) : D("", !0)
					])) : g.value && i.value.status === "open" ? (L(), O("div", Ri, [
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-small",
							style: {
								flex: "0 0 auto",
								height: "30px"
							},
							disabled: u.value,
							onClick: (t) => oe(e)
						}, "Take off the run", 8, zi),
						n > 0 ? (L(), O("button", {
							key: 0,
							type: "button",
							class: "dsp-btn dsp-btn-small",
							style: {
								flex: "0 0 auto",
								height: "30px"
							},
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} up`,
							title: "Move up",
							onClick: (t) => P(e, "up")
						}, "↑", 8, Bi)) : D("", !0),
						n < a.value.length - 1 ? (L(), O("button", {
							key: 1,
							type: "button",
							class: "dsp-btn dsp-btn-small",
							style: {
								flex: "0 0 auto",
								height: "30px"
							},
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} down`,
							title: "Move down",
							onClick: (t) => P(e, "down")
						}, "↓", 8, Vi)) : D("", !0)
					])) : g.value && i.value.status === "out" && e.status === "delivered" ? (L(), O("div", Hi, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ge(e)
					}, "Wrong amount or method: correct it", 8, Ui)])) : g.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (L(), O("div", Wi, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => pe(e)
					}, "Marked by mistake: put back", 8, Gi)])) : D("", !0)
				]))), 128))]),
				k("div", Ki, [
					k("h2", null, "Load sheet " + V(i.value.number), 1),
					k("p", null, [j(V(H(J).organization) + " · " + V(i.value.date) + " · Rider: " + V(i.value.rider), 1), i.value.vehicle ? (L(), O(s, { key: 0 }, [j(" · Vehicle: " + V(i.value.vehicle), 1)], 64)) : D("", !0)]),
					i.value.notes ? (L(), O("p", qi, "Note: " + V(i.value.notes), 1)) : D("", !0),
					k("div", Ji, [k("table", Yi, [
						t[44] ||= k("thead", null, [k("tr", null, [
							k("th", null, "#"),
							k("th", null, "Order"),
							k("th", null, "Customer"),
							k("th", null, "Address"),
							k("th", null, "Items"),
							k("th", { class: "dsp-num" }, "To collect"),
							k("th", null, "Received by (sign)")
						])], -1),
						k("tbody", null, [(L(!0), O(s, null, B(a.value, (e, n) => (L(), O("tr", { key: e.id }, [
							k("td", null, V(n + 1), 1),
							k("td", null, V(e.order?.number), 1),
							k("td", null, [j(V(e.order?.customer), 1), e.order?.phone ? (L(), O("div", Xi, V(e.order.phone), 1)) : D("", !0)]),
							k("td", null, V(e.order?.address || ""), 1),
							k("td", null, [(L(!0), O(s, null, B(e.order?.items || [], (e, t) => (L(), O("div", { key: t }, V(e.quantity) + " x " + V(e.name), 1))), 128))]),
							k("td", Zi, V(H(Q)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[42] ||= k("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						k("tfoot", null, [k("tr", null, [
							k("td", Qi, V(a.value.length) + " order(s)", 1),
							k("td", $i, V(H(Q)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[43] ||= k("td", null, null, -1)
						])])
					])]),
					t[45] ||= k("div", { class: "dsp-sheet-foot" }, [
						k("span", null, "Loaded by"),
						k("span", null, "Rider"),
						k("span", null, "Cash received by")
					], -1)
				])
			], 64))], 64)) : D("", !0)
		]));
	}
}, ta = { style: { "margin-top": "16px" } }, na = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, ra = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, ia = { class: "dsp-head" }, aa = { class: "dsp-grid" }, oa = { class: "dsp-field" }, sa = { class: "dsp-field" }, ca = { class: "dsp-field" }, la = ["value"], ua = { class: "dsp-field" }, da = { class: "dsp-head" }, fa = { class: "dsp-grid" }, pa = { class: "dsp-field" }, ma = { class: "dsp-field" }, ha = { class: "dsp-field" }, ga = {
	key: 4,
	class: "dsp-card",
	style: { "margin-bottom": "16px" }
}, _a = { class: "dsp-head" }, va = {
	key: 0,
	class: "dsp-neg"
}, ya = { key: 1 }, ba = {
	key: 2,
	class: "dsp-muted"
}, xa = { class: "dsp-grid" }, Sa = { class: "dsp-field" }, Ca = { class: "dsp-field" }, wa = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Ta = ["disabled"], Ea = {
	key: 4,
	class: "dsp-table-wrap",
	style: { "margin-top": "16px" }
}, Da = { class: "dsp-table" }, Oa = { class: "dsp-num" }, ka = { class: "dsp-num" }, Aa = { class: "dsp-two" }, ja = { class: "dsp-card" }, Ma = { class: "dsp-head" }, Na = {
	key: 0,
	class: "dsp-muted"
}, Pa = {
	key: 1,
	class: "dsp-table-wrap"
}, Fa = { class: "dsp-table" }, Ia = { class: "dsp-num" }, La = ["onClick"], Ra = ["onClick"], za = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, Ba = { class: "dsp-head" }, Va = {
	key: 0,
	class: "dsp-muted"
}, Ha = {
	key: 1,
	class: "dsp-table-wrap"
}, Ua = { class: "dsp-table" }, Wa = ["onClick"], Ga = {
	__name: "People",
	setup(e) {
		let t = z(""), n = z(""), r = R({
			open: !1,
			id: null,
			name: "",
			phone: "",
			user_id: null,
			is_active: !0
		}), i = R({
			open: !1,
			id: null,
			name: "",
			plate: "",
			is_active: !0
		}), a = R({
			open: !1,
			id: null,
			entries: [],
			amount: "",
			note: "",
			busy: !1
		}), o = T(() => J.riders.find((e) => e.id === a.id) || null), c = {
			shortage: "Cash short",
			excess: "Cash over",
			repayment: "Paid back",
			payout: "Paid to rider"
		};
		function l(e = null) {
			t.value = "", n.value = "", i.open = !1, a.open = !1, Object.assign(r, e ? {
				open: !0,
				id: e.id,
				name: e.name,
				phone: e.phone || "",
				user_id: e.user_id,
				is_active: e.is_active
			} : {
				open: !0,
				id: null,
				name: "",
				phone: "",
				user_id: null,
				is_active: !0
			});
		}
		async function u(e) {
			t.value = "", n.value = "", r.open = !1, i.open = !1, Object.assign(a, {
				open: !0,
				id: e.id,
				entries: [],
				amount: String(Math.abs(Number(e.balance || 0)) || ""),
				note: ""
			});
			let o = await X(`riders/${e.id}/entries`);
			o.ok ? a.entries = o.data.entries : t.value = o.error;
		}
		async function d() {
			t.value = "", a.busy = !0;
			let e = await Z(`riders/${a.id}/payment`, {
				amount: a.amount,
				note: a.note || null
			});
			a.busy = !1, e.ok ? (J.riders = e.data.riders, a.entries = e.data.entries, a.amount = String(Math.abs(Number(o.value?.balance || 0)) || ""), a.note = "", n.value = "Saved.") : t.value = e.error;
		}
		let f = (e) => Number(e?.balance || 0) > .004, p = (e) => Number(e?.balance || 0) < -.004;
		function m(e = null) {
			t.value = "", n.value = "", r.open = !1, a.open = !1, Object.assign(i, e ? {
				open: !0,
				id: e.id,
				name: e.name,
				plate: e.plate || "",
				is_active: e.is_active
			} : {
				open: !0,
				id: null,
				name: "",
				plate: "",
				is_active: !0
			});
		}
		async function h() {
			t.value = "";
			let e = await Z(r.id ? `riders/${r.id}` : "riders", {
				name: r.name,
				phone: r.phone || null,
				user_id: r.user_id || null,
				is_active: r.is_active
			});
			e.ok ? (J.riders = e.data.riders, r.open = !1, n.value = "Rider saved.") : t.value = e.error;
		}
		async function g() {
			t.value = "";
			let e = await Z(i.id ? `vehicles/${i.id}` : "vehicles", {
				name: i.name,
				plate: i.plate || null,
				is_active: i.is_active
			});
			e.ok ? (J.vehicles = e.data.vehicles, i.open = !1, n.value = "Vehicle saved.") : t.value = e.error;
		}
		let _ = (e) => J.users.find((t) => t.id === e)?.name || "";
		return (e, v) => (L(), O("div", ta, [
			t.value ? (L(), O("p", na, V(t.value), 1)) : D("", !0),
			n.value ? (L(), O("p", ra, V(n.value), 1)) : D("", !0),
			r.open ? (L(), O("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: q(h, ["prevent"])
			}, [
				k("div", ia, [k("h2", null, V(r.id ? "Edit rider" : "New rider"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				k("div", aa, [
					k("label", oa, [v[14] ||= k("span", null, "Name", -1), K(k("input", {
						"onUpdate:modelValue": v[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[G, r.name]])]),
					k("label", sa, [v[15] ||= k("span", null, "Phone (optional)", -1), K(k("input", {
						"onUpdate:modelValue": v[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[G, r.phone]])]),
					k("label", ca, [v[17] ||= k("span", null, "Signs in as (optional)", -1), K(k("select", {
						"onUpdate:modelValue": v[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [v[16] ||= k("option", { value: null }, "No login: the office marks the stops", -1), (L(!0), O(s, null, B(H(J).users, (e) => (L(), O("option", {
						key: e.id,
						value: e.id
					}, V(e.name), 9, la))), 128))], 512), [[W, r.user_id]])]),
					k("label", ua, [v[19] ||= k("span", null, "Status", -1), K(k("select", {
						"onUpdate:modelValue": v[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...v[18] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[W, r.is_active]])])
				]),
				v[20] ||= k("p", {
					class: "dsp-muted dsp-small",
					style: { "margin-top": "8px" }
				}, " To let a rider mark deliveries on their phone, create a user for them with the Rider role, then pick that user here. ", -1),
				v[21] ||= k("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save rider", -1)
			], 32)) : D("", !0),
			i.open ? (L(), O("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: q(g, ["prevent"])
			}, [
				k("div", da, [k("h2", null, V(i.id ? "Edit vehicle" : "New vehicle"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				k("div", fa, [
					k("label", pa, [v[22] ||= k("span", null, "Name", -1), K(k("input", {
						"onUpdate:modelValue": v[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[G, i.name]])]),
					k("label", ma, [v[23] ||= k("span", null, "Number plate (optional)", -1), K(k("input", {
						"onUpdate:modelValue": v[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[G, i.plate]])]),
					k("label", ha, [v[25] ||= k("span", null, "Status", -1), K(k("select", {
						"onUpdate:modelValue": v[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...v[24] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[W, i.is_active]])])
				]),
				v[26] ||= k("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : D("", !0),
			a.open && o.value ? (L(), O("div", ga, [
				k("div", _a, [k("h2", null, "Balance of " + V(o.value.name), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[9] ||= (e) => a.open = !1
				}, "Close")]),
				f(o.value) ? (L(), O("p", va, V(o.value.name) + " owes " + V(H(Q)(o.value.balance)) + ".", 1)) : p(o.value) ? (L(), O("p", ya, V(o.value.name) + " is owed " + V(H(Q)(Math.abs(Number(o.value.balance)))) + ".", 1)) : (L(), O("p", ba, "Nothing is owed either way.")),
				f(o.value) || p(o.value) ? (L(), O("form", {
					key: 3,
					style: { "margin-top": "12px" },
					onSubmit: q(d, ["prevent"])
				}, [
					k("div", xa, [k("label", Sa, [k("span", null, V(f(o.value) ? "Cash the rider pays back now" : "Cash paid to the rider now"), 1), K(k("input", {
						"onUpdate:modelValue": v[10] ||= (e) => a.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[G, a.amount]])]), k("label", Ca, [v[27] ||= k("span", null, "Note (optional)", -1), K(k("input", {
						"onUpdate:modelValue": v[11] ||= (e) => a.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500"
					}, null, 512), [[G, a.note]])])]),
					H(J).accounts ? (L(), O("p", wa, "Posted to Accounts: Cash in hand and Employee advances.")) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: a.busy
					}, V(f(o.value) ? "Record cash received" : "Record cash paid"), 9, Ta)
				], 32)) : D("", !0),
				a.entries.length ? (L(), O("div", Ea, [k("table", Da, [v[28] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", null, "What"),
					k("th", null, "Run"),
					k("th", null, "Note"),
					k("th", { class: "dsp-num" }, "Rider owes"),
					k("th", { class: "dsp-num" }, "Rider is owed")
				])], -1), k("tbody", null, [(L(!0), O(s, null, B(a.entries, (e) => (L(), O("tr", { key: e.id }, [
					k("td", null, V(e.date), 1),
					k("td", null, V(c[e.kind] || e.kind), 1),
					k("td", null, V(e.run || ""), 1),
					k("td", null, V(e.note || ""), 1),
					k("td", Oa, V(Number(e.amount) > 0 ? H(Q)(e.amount) : ""), 1),
					k("td", ka, V(Number(e.amount) < 0 ? H(Q)(Math.abs(Number(e.amount))) : ""), 1)
				]))), 128))])])])) : D("", !0)
			])) : D("", !0),
			k("div", Aa, [k("div", ja, [k("div", Ma, [v[29] ||= k("h2", null, "Riders", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[12] ||= (e) => l()
			}, "Add rider")]), H(J).riders.length ? (L(), O("div", Pa, [k("table", Fa, [v[30] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Phone"),
				k("th", null, "Signs in as"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Balance"),
				k("th")
			])], -1), k("tbody", null, [(L(!0), O(s, null, B(H(J).riders, (e) => (L(), O("tr", { key: e.id }, [
				k("td", null, V(e.name), 1),
				k("td", null, V(e.phone || ""), 1),
				k("td", null, V(e.user_id ? _(e.user_id) : ""), 1),
				k("td", null, [k("span", { class: F(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, V(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", Ia, [k("button", {
					type: "button",
					class: F(["dsp-link", { "dsp-neg": f(e) }]),
					onClick: (t) => u(e)
				}, V(f(e) ? `Owes ${H(Q)(e.balance)}` : p(e) ? `Owed ${H(Q)(Math.abs(Number(e.balance)))}` : "Nothing owed"), 11, La)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => l(e)
				}, "Edit", 8, Ra)])
			]))), 128))])])])) : (L(), O("p", Na, "No riders yet."))]), k("div", za, [k("div", Ba, [v[31] ||= k("h2", null, "Vehicles", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[13] ||= (e) => m()
			}, "Add vehicle")]), H(J).vehicles.length ? (L(), O("div", Ha, [k("table", Ua, [v[32] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Number plate"),
				k("th", null, "Status"),
				k("th")
			])], -1), k("tbody", null, [(L(!0), O(s, null, B(H(J).vehicles, (e) => (L(), O("tr", { key: e.id }, [
				k("td", null, V(e.name), 1),
				k("td", null, V(e.plate || ""), 1),
				k("td", null, [k("span", { class: F(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, V(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => m(e)
				}, "Edit", 8, Wa)])
			]))), 128))])])])) : (L(), O("p", Va, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, Ka = { class: "dsp" }, qa = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Ja = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, Ya = ["aria-current", "onClick"], Xa = {
	key: 2,
	class: "dsp-muted"
}, Za = {
	__name: "Dispatch",
	props: {
		title: {
			type: String,
			default: "Dispatch"
		},
		dataUrl: {
			type: String,
			required: !0
		},
		actionUrl: {
			type: String,
			required: !0
		},
		currency: {
			type: String,
			default: "USD"
		},
		organization: {
			type: String,
			default: ""
		}
	},
	setup(e) {
		let { layouts: { AppLayout: t }, ui: { PageHeader: n }, Inertia: { Head: r } } = window.Inventoros, i = e;
		J.dataUrl = i.dataUrl, J.actionUrl = i.actionUrl, J.currency = i.currency, J.organization = i.organization;
		let a = T(() => [{
			name: "runs",
			label: J.can.manage ? "Runs" : "My runs"
		}, ...J.can.manage ? [{
			name: "riders",
			label: "Riders and vehicles"
		}] : []]), o = z("runs"), c = z(null), l = z("");
		function u() {
			let e = window.location.hash.replace(/^#\/?/, ""), t = e.match(/^run\/(\d+)$/);
			if (t) {
				o.value = "runs", c.value = Number(t[1]);
				return;
			}
			c.value = null;
			let n = e === "new" ? J.can.manage : a.value.some((t) => t.name === e);
			o.value = n ? e : "runs";
		}
		function d(e) {
			window.history.replaceState(null, "", `#${e}`), u();
		}
		return I(async () => {
			let e = await vn();
			e.ok || (l.value = e.error), u(), window.addEventListener("hashchange", u);
		}), tt(() => window.removeEventListener("hashchange", u)), (i, u) => (L(), O(s, null, [M(H(r), { title: e.title }, null, 8, ["title"]), M(H(t), null, {
			default: fn(() => [k("div", Ka, [
				M(H(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (L(), O("p", qa, V(l.value), 1)) : D("", !0),
				H(J).ready ? (L(), O(s, { key: 1 }, [a.value.length > 1 ? (L(), O("nav", Ja, [(L(!0), O(s, null, B(a.value, (e) => (L(), O("button", {
					key: e.name,
					type: "button",
					class: F(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, V(e.label), 11, Ya))), 128))])) : D("", !0), c.value ? (L(), E(ea, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (L(), E(ir, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (L(), E(Ga, { key: 3 })) : (L(), E(In, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? D("", !0) : (L(), O("p", Xa, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function Qa(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", Za);
}
export { Qa as default };
