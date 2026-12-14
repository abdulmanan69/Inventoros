var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: ee, callWithErrorHandling: te, camelize: x, capitalize: ne, cloneVNode: re, compatUtils: ie, compile: ae, computed: S, createApp: C, createBlock: w, createCommentVNode: T, createElementBlock: E, createElementVNode: D, createHydrationRenderer: oe, createPropsRestProxy: se, createRenderer: ce, createSSRApp: le, createSlots: ue, createStaticVNode: de, createTextVNode: O, createVNode: k, customRef: fe, defineAsyncComponent: pe, defineComponent: me, defineCustomElement: he, defineEmits: ge, defineExpose: _e, defineModel: ve, defineOptions: ye, defineProps: be, defineSSRCustomElement: xe, defineSlots: Se, devtools: Ce, effect: we, effectScope: Te, getCurrentInstance: Ee, getCurrentScope: De, getCurrentWatcher: Oe, getTransitionRawChildren: ke, guardReactiveProps: Ae, h: je, handleError: Me, hasInjectionContext: Ne, hydrate: Pe, hydrateOnIdle: Fe, hydrateOnInteraction: Ie, hydrateOnMediaQuery: Le, hydrateOnVisible: Re, initCustomFormatter: ze, initDirectivesForSSR: Be, inject: Ve, isMemoSame: He, isProxy: Ue, isReactive: We, isReadonly: Ge, isRef: Ke, isRuntimeOnly: qe, isShallow: Je, isVNode: Ye, markRaw: Xe, mergeDefaults: Ze, mergeModels: Qe, mergeProps: $e, nextTick: et, nodeOps: tt, normalizeClass: A, normalizeProps: nt, normalizeStyle: rt, onActivated: it, onBeforeMount: at, onBeforeUnmount: ot, onBeforeUpdate: st, onDeactivated: ct, onErrorCaptured: lt, onMounted: j, onRenderTracked: ut, onRenderTriggered: dt, onScopeDispose: ft, onServerPrefetch: pt, onUnmounted: mt, onUpdated: ht, onWatcherCleanup: gt, openBlock: M, patchProp: _t, popScopeId: vt, provide: yt, proxyRefs: bt, pushScopeId: xt, queuePostFlushCb: St, reactive: N, readonly: Ct, ref: P, registerRuntimeCompiler: wt, render: Tt, renderList: F, renderSlot: Et, resolveComponent: Dt, resolveDirective: Ot, resolveDynamicComponent: kt, resolveFilter: At, resolveTransitionHooks: jt, setBlockTracking: Mt, setDevtoolsHook: Nt, setTransitionHooks: Pt, shallowReactive: Ft, shallowReadonly: It, shallowRef: Lt, ssrContextKey: Rt, ssrUtils: zt, stop: Bt, toDisplayString: I, toHandlerKey: Vt, toHandlers: Ht, toRaw: Ut, toRef: Wt, toRefs: Gt, toValue: Kt, transformVNodeArgs: qt, triggerRef: Jt, unref: L, useAttrs: Yt, useCssModule: Xt, useCssVars: Zt, useHost: Qt, useId: $t, useModel: en, useSSRContext: tn, useShadowRoot: nn, useSlots: rn, useTemplateRef: an, useTransitionState: on, vModelCheckbox: sn, vModelDynamic: cn, vModelRadio: ln, vModelSelect: R, vModelText: z, vShow: un, version: dn, warn: fn, watch: pn, watchEffect: mn, watchPostEffect: hn, watchSyncEffect: gn, withAsyncContext: _n, withCtx: vn, withDefaults: yn, withDirectives: B, withKeys: bn, withMemo: xn, withModifiers: V, withScopeId: Sn } = window.Inventoros.Vue, H = N({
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
}), Cn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function U(e, t, n) {
	try {
		let r = Cn(), i = await fetch(t, {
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
function W(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return U("GET", `${H.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function G(e, t = {}) {
	return U("POST", `${H.actionUrl}/${e}`, t);
}
async function K() {
	let e = await W("boot");
	return e.ok && (H.riders = e.data.riders, H.vehicles = e.data.vehicles, H.users = e.data.users || [], H.can = e.data.can, H.accounts = !!e.data.accounts, H.today = e.data.today, H.ready = !0), e;
}
function q(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: H.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
var J = {
	open: "Loading",
	out: "Out for delivery",
	settled: "Settled",
	cancelled: "Cancelled"
}, Y = {
	open: "dsp-badge-open",
	out: "dsp-badge-out",
	settled: "dsp-badge-good",
	cancelled: "dsp-badge-bad"
}, wn = {
	pending: "To deliver",
	delivered: "Delivered",
	failed: "Not delivered",
	returned: "Returned"
}, Tn = {
	pending: "dsp-badge-out",
	delivered: "dsp-badge-good",
	failed: "dsp-badge-bad",
	returned: "dsp-badge-bad"
};
function X(e, t = { danger: !0 }) {
	let n = window.Inventoros?.dialogs;
	return n ? n.confirm(e, t) : Promise.resolve(window.confirm(e));
}
// plugins/dispatch/ui/src/views/Runs.vue
var En = {
	class: "dsp-row dsp-noprint",
	style: {
		margin: "16px 0",
		"justify-content": "space-between"
	}
}, Dn = {
	class: "dsp-field",
	style: { "min-width": "180px" }
}, On = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, kn = {
	key: 1,
	class: "dsp-card"
}, An = {
	key: 2,
	class: "dsp-card"
}, jn = {
	key: 0,
	class: "dsp-muted"
}, Mn = {
	key: 1,
	class: "dsp-muted"
}, Nn = {
	key: 2,
	class: "dsp-table-wrap"
}, Pn = { class: "dsp-table" }, Fn = ["onClick"], In = { class: "dsp-num" }, Ln = { class: "dsp-num" }, Rn = { class: "dsp-num" }, zn = {
	__name: "Runs",
	emits: [
		"open",
		"new",
		"riders"
	],
	setup(e, { emit: t }) {
		let n = t, r = P("active"), i = P([]), a = P(""), o = P(!0);
		async function c() {
			o.value = !0, a.value = "";
			let e = await W("runs", { status: r.value });
			o.value = !1, e.ok ? i.value = e.data.runs : a.value = e.error;
		}
		let l = () => H.riders.filter((e) => e.is_active).length;
		return pn(r, c), j(c), (e, t) => (M(), E("div", null, [
			D("div", En, [D("label", Dn, [t[4] ||= D("span", null, "Show", -1), B(D("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				D("option", { value: "active" }, "Loading and out for delivery", -1),
				D("option", { value: "settled" }, "Settled", -1),
				D("option", { value: "all" }, "All runs", -1)
			]], 512), [[R, r.value]])]), L(H).can.manage && l() ? (M(), E("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : T("", !0)]),
			a.value ? (M(), E("p", On, I(a.value), 1)) : T("", !0),
			L(H).can.manage && !l() ? (M(), E("div", kn, [
				t[5] ||= D("h2", null, "Add a rider first", -1),
				t[6] ||= D("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (M(), E("div", An, [o.value ? (M(), E("p", jn, "Loading...")) : i.value.length ? (M(), E("div", Nn, [D("table", Pn, [t[7] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Run"),
				D("th", null, "Date"),
				D("th", null, "Rider"),
				D("th", null, "Vehicle"),
				D("th", null, "Status"),
				D("th", { class: "dsp-num" }, "Stops"),
				D("th", { class: "dsp-num" }, "Left"),
				D("th", { class: "dsp-num" }, "Cash collected")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(i.value, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, I(e.number), 9, Fn)]),
				D("td", null, I(e.date), 1),
				D("td", null, I(e.rider), 1),
				D("td", null, I(e.vehicle || ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", L(Y)[e.status]]) }, I(L(J)[e.status]), 3)]),
				D("td", In, I(e.stops), 1),
				D("td", Ln, I(e.pending), 1),
				D("td", Rn, I(L(q)(e.collected)), 1)
			]))), 128))])])])) : (M(), E("p", Mn, I(L(H).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
		]));
	}
}, Bn = { class: "dsp-head" }, Vn = {
	key: 0,
	class: "dsp-grid"
}, Hn = { class: "dsp-field" }, Un = { class: "dsp-field" }, Wn = ["value"], Gn = { class: "dsp-field" }, Kn = ["value"], qn = { class: "dsp-field" }, Jn = {
	key: 1,
	class: "dsp-muted"
}, Yn = {
	key: 2,
	class: "dsp-muted"
}, Xn = {
	class: "dsp-field",
	style: {
		"max-width": "360px",
		"margin-bottom": "12px"
	}
}, Zn = { class: "dsp-table-wrap" }, Qn = { class: "dsp-table" }, $n = ["checked"], er = ["value", "aria-label"], tr = {
	key: 0,
	class: "dsp-muted dsp-small"
}, nr = { class: "dsp-num" }, rr = { class: "dsp-num" }, ir = {
	key: 4,
	class: "dsp-message dsp-message-bad"
}, ar = {
	class: "dsp-row",
	style: {
		"margin-top": "16px",
		"justify-content": "space-between"
	}
}, or = ["disabled"], Z = {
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
		let n = e, r = t, i = S(() => H.riders.filter((e) => e.is_active)), a = S(() => H.vehicles.filter((e) => e.is_active)), o = N({
			date: H.today,
			rider_id: i.value[0]?.id ?? null,
			vehicle_id: null,
			notes: ""
		}), c = P([]), l = P([]), u = P(""), d = P(""), f = P(!0), p = P(!1), m = S(() => {
			let e = u.value.trim().toLowerCase();
			return e ? c.value.filter((t) => `${t.number} ${t.customer || ""} ${t.address || ""}`.toLowerCase().includes(e)) : c.value;
		}), h = S(() => c.value.filter((e) => l.value.includes(e.id))), g = S(() => h.value.reduce((e, t) => e + Number(t.due || 0), 0)), _ = S(() => m.value.length > 0 && m.value.every((e) => l.value.includes(e.id)));
		function v() {
			let e = m.value.map((e) => e.id);
			l.value = _.value ? l.value.filter((t) => !e.includes(t)) : [.../* @__PURE__ */ new Set([...l.value, ...e])];
		}
		async function y() {
			let e = await W("orders");
			f.value = !1, e.ok ? c.value = e.data.orders : d.value = e.error;
		}
		async function b() {
			d.value = "", p.value = !0;
			let e = n.runId ? await G(`runs/${n.runId}/orders`, { order_ids: l.value }) : await G("runs", {
				date: o.date,
				rider_id: o.rider_id,
				vehicle_id: o.vehicle_id || null,
				notes: o.notes || null,
				order_ids: l.value
			});
			p.value = !1, e.ok ? r("saved", e.data.run.id) : d.value = e.error;
		}
		return j(y), (t, n) => (M(), E("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: V(b, ["prevent"])
		}, [
			D("div", Bn, [D("h2", null, I(e.runId ? "Add orders to the run" : "New run"), 1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? T("", !0) : (M(), E("div", Vn, [
				D("label", Hn, [n[7] ||= D("span", null, "Date", -1), B(D("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[z, o.date]])]),
				D("label", Un, [n[8] ||= D("span", null, "Rider", -1), B(D("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(M(!0), E(s, null, F(i.value, (e) => (M(), E("option", {
					key: e.id,
					value: e.id
				}, I(e.name), 9, Wn))), 128))], 512), [[R, o.rider_id]])]),
				D("label", Gn, [n[10] ||= D("span", null, "Vehicle (optional)", -1), B(D("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= D("option", { value: null }, "None", -1), (M(!0), E(s, null, F(a.value, (e) => (M(), E("option", {
					key: e.id,
					value: e.id
				}, I(e.name) + I(e.plate ? ` (${e.plate})` : ""), 9, Kn))), 128))], 512), [[R, o.vehicle_id]])]),
				D("label", qn, [n[11] ||= D("span", null, "Note (optional)", -1), B(D("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[z, o.notes]])])
			])),
			n[19] ||= D("h3", null, "Orders to send", -1),
			f.value ? (M(), E("p", Jn, "Loading...")) : c.value.length ? (M(), E(s, { key: 3 }, [D("label", Xn, [n[12] ||= D("span", null, "Find an order", -1), B(D("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[z, u.value]])]), D("div", Zn, [D("table", Qn, [D("thead", null, [D("tr", null, [
				D("th", null, [D("input", {
					type: "checkbox",
					class: "dsp-check",
					checked: _.value,
					"aria-label": "Select all shown orders",
					onChange: v
				}, null, 40, $n)]),
				n[13] ||= D("th", null, "Order", -1),
				n[14] ||= D("th", null, "Customer", -1),
				n[15] ||= D("th", null, "Address", -1),
				n[16] ||= D("th", null, "Status", -1),
				n[17] ||= D("th", { class: "dsp-num" }, "Items", -1),
				n[18] ||= D("th", { class: "dsp-num" }, "To collect", -1)
			])]), D("tbody", null, [(M(!0), E(s, null, F(m.value, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, [B(D("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, er), [[sn, l.value]])]),
				D("td", null, I(e.number), 1),
				D("td", null, [O(I(e.customer), 1), e.phone ? (M(), E("div", tr, I(e.phone), 1)) : T("", !0)]),
				D("td", null, I(e.address || ""), 1),
				D("td", null, I(e.status), 1),
				D("td", nr, I(e.items_count), 1),
				D("td", rr, I(L(q)(e.due)), 1)
			]))), 128))])])])], 64)) : (M(), E("p", Yn, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (M(), E("p", ir, I(d.value), 1)) : T("", !0),
			D("div", ar, [D("span", null, I(l.value.length) + " selected, " + I(L(q)(g.value)) + " to collect", 1), D("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, I(e.runId ? "Add to run" : "Create run"), 9, or)])
		], 32));
	}
}, sr = { style: { "margin-top": "16px" } }, cr = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, lr = {
	key: 1,
	class: "dsp-message dsp-message-ok dsp-noprint"
}, ur = {
	key: 2,
	class: "dsp-muted"
}, dr = {
	class: "dsp-head dsp-noprint",
	style: { "margin-top": "12px" }
}, fr = { style: {
	margin: "0",
	"font-size": "18px"
} }, pr = { class: "dsp-row" }, mr = ["disabled"], hr = ["disabled"], gr = ["disabled", "title"], _r = { class: "dsp-tiles dsp-noprint" }, vr = { class: "dsp-tile" }, yr = { class: "dsp-tile" }, br = { class: "dsp-tile" }, xr = { class: "dsp-tile" }, Sr = {
	key: 0,
	class: "dsp-tile"
}, Cr = {
	key: 0,
	class: "dsp-neg"
}, wr = { key: 1 }, Tr = {
	key: 0,
	class: "dsp-muted dsp-noprint",
	style: { "margin-top": "12px" }
}, Er = {
	key: 1,
	class: "dsp-muted",
	style: { "margin-top": "12px" }
}, Dr = { class: "dsp-head" }, Or = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, kr = { class: "dsp-field" }, Ar = { class: "dsp-field" }, jr = ["required"], Mr = {
	key: 0,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Nr = ["disabled"], Pr = {
	class: "dsp-stops dsp-noprint",
	style: { "margin-top": "16px" }
}, Fr = {
	key: 0,
	class: "dsp-muted"
}, Ir = { class: "dsp-stop-top" }, Lr = ["href"], Rr = {
	key: 0,
	class: "dsp-muted"
}, zr = { class: "dsp-muted dsp-small" }, Br = {
	key: 1,
	class: "dsp-due"
}, Vr = {
	key: 2,
	class: "dsp-due"
}, Hr = {
	key: 3,
	class: "dsp-muted"
}, Ur = { class: "dsp-grid" }, Wr = {
	key: 0,
	class: "dsp-field"
}, Gr = { class: "dsp-field" }, Kr = ["required"], qr = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Jr = { class: "dsp-stop-actions" }, Yr = ["disabled"], Xr = { class: "dsp-grid" }, Zr = { class: "dsp-field" }, Qr = { class: "dsp-field" }, $r = { class: "dsp-stop-actions" }, ei = ["disabled"], ti = {
	key: 6,
	class: "dsp-stop-actions"
}, ni = ["onClick"], ri = ["onClick"], ii = ["onClick"], ai = {
	key: 7,
	class: "dsp-stop-actions"
}, oi = ["disabled", "onClick"], si = {
	key: 8,
	class: "dsp-stop-actions"
}, ci = ["disabled", "onClick"], li = {
	key: 9,
	class: "dsp-stop-actions"
}, ui = ["disabled", "onClick"], di = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, fi = { key: 0 }, pi = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, mi = { class: "dsp-table" }, hi = {
	key: 0,
	class: "dsp-small"
}, gi = { class: "dsp-num" }, _i = { colspan: "5" }, vi = { class: "dsp-num" }, yi = {
	__name: "RunDetail",
	props: { id: {
		type: Number,
		required: !0
	} },
	emits: ["back"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = P(null), a = P([]), o = P(""), c = P(""), l = P(!1), u = P(!1), d = N({
			id: null,
			status: "delivered",
			collected: "",
			note: ""
		}), f = N({
			open: !1,
			cash_handed: "",
			note: ""
		}), p = N({
			id: null,
			collected: "",
			note: ""
		}), m = S(() => H.can.manage), h = S(() => i.value?.status === "out" && (H.can.manage || H.can.deliver)), g = S(() => Number(f.cash_handed || 0) - Number(i.value?.collected || 0));
		function _(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function v() {
			let e = await W(`runs/${n.id}`);
			e.ok ? _(e.data) : o.value = e.error;
		}
		async function y(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await G(e, t);
			return u.value = !1, r.ok ? (_(r.data), c.value = n, !0) : (o.value = r.error, !1);
		}
		async function b() {
			await X(`Send ${i.value.number} out? Its ${i.value.stops} order(s) will be marked shipped.`, { danger: !1 }) && await y(`runs/${n.id}/dispatch`, {}, "The run is out for delivery.");
		}
		async function ee() {
			await X(`Cancel ${i.value.number}? Its orders go back to the waiting list.`) && await y(`runs/${n.id}/cancel`, {}, "Run cancelled.");
		}
		async function te(e) {
			await X(`Take order ${e.order?.number} off this run?`) && await y(`stops/${e.id}/remove`, {}, "Order taken off the run.");
		}
		function x(e, t) {
			o.value = "", c.value = "", Object.assign(d, {
				id: e.id,
				status: t,
				collected: t === "delivered" ? String(Number(e.order?.due || 0)) : "",
				note: ""
			});
		}
		async function ne() {
			await y(`stops/${d.id}/result`, {
				status: d.status,
				collected: d.status === "delivered" ? d.collected === "" ? 0 : d.collected : null,
				note: d.note || null
			}, d.status === "delivered" ? "Marked delivered." : "Marked. The order can go on another run.") && (d.id = null);
		}
		async function re(e) {
			await y(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function ie() {
			o.value = "", c.value = "", Object.assign(f, {
				open: !0,
				cash_handed: String(Number(i.value.collected || 0)),
				note: ""
			});
		}
		async function ae() {
			await y(`runs/${n.id}/settle`, {
				cash_handed: f.cash_handed,
				note: f.note || null
			}, "Run settled.") && (f.open = !1, K());
		}
		function C(e) {
			o.value = "", c.value = "", d.id = null, Object.assign(p, {
				id: e.id,
				collected: String(Number(e.collected || 0)),
				note: ""
			});
		}
		async function oe() {
			await y(`stops/${p.id}/correct`, {
				collected: p.collected === "" ? 0 : p.collected,
				note: p.note
			}, "Cash corrected. The order payment was replaced.") && (p.id = null);
		}
		function se() {
			l.value = !1, c.value = "Orders added.", v();
		}
		let ce = () => window.print();
		return j(v), (e, t) => (M(), E("div", sr, [
			D("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (M(), E("p", cr, I(o.value), 1)) : T("", !0),
			c.value ? (M(), E("p", lr, I(c.value), 1)) : T("", !0),
			!i.value && !o.value ? (M(), E("p", ur, "Loading...")) : T("", !0),
			i.value ? (M(), E(s, { key: 3 }, [l.value ? (M(), w(Z, {
				key: 0,
				"run-id": i.value.id,
				onSaved: se,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (M(), E(s, { key: 1 }, [
				D("div", dr, [D("h2", fr, [O(I(i.value.number) + " ", 1), D("span", { class: A(["dsp-badge", L(Y)[i.value.status]]) }, I(L(J)[i.value.status]), 3)]), D("div", pr, [
					D("button", {
						type: "button",
						class: "dsp-btn",
						onClick: ce
					}, "Print load sheet"),
					m.value && i.value.status === "open" ? (M(), E(s, { key: 0 }, [
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[2] ||= (e) => l.value = !0
						}, "Add orders"),
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-danger",
							disabled: u.value,
							onClick: ee
						}, "Cancel run", 8, mr),
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value || !i.value.stops,
							onClick: b
						}, "Send out", 8, hr)
					], 64)) : T("", !0),
					m.value && i.value.status === "out" && !f.open ? (M(), E("button", {
						key: 1,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: ie
					}, " Settle cash ", 8, gr)) : T("", !0)
				])]),
				D("div", _r, [
					D("div", vr, [
						t[12] ||= D("span", null, "Rider", -1),
						D("strong", null, I(i.value.rider), 1),
						D("small", null, I(i.value.vehicle || "No vehicle") + " · " + I(i.value.date), 1)
					]),
					D("div", yr, [
						t[13] ||= D("span", null, "Stops", -1),
						D("strong", null, I(i.value.stops), 1),
						D("small", null, I(i.value.delivered) + " delivered, " + I(i.value.failed + i.value.returned) + " not, " + I(i.value.pending) + " left", 1)
					]),
					D("div", br, [t[14] ||= D("span", null, "Still to collect", -1), D("strong", null, I(L(q)(i.value.to_collect)), 1)]),
					D("div", xr, [t[15] ||= D("span", null, "Cash collected", -1), D("strong", null, I(L(q)(i.value.collected)), 1)]),
					i.value.status === "settled" ? (M(), E("div", Sr, [
						t[16] ||= D("span", null, "Cash handed in", -1),
						D("strong", null, I(L(q)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (M(), E("small", wr, "Matches")) : (M(), E("small", Cr, I(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + I(L(q)(Math.abs(Number(i.value.difference)))), 1))
					])) : T("", !0)
				]),
				i.value.status === "out" && m.value && i.value.pending > 0 ? (M(), E("p", Tr, " Mark all " + I(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : T("", !0),
				i.value.settle_note ? (M(), E("p", Er, "Settlement note: " + I(i.value.settle_note), 1)) : T("", !0),
				f.open ? (M(), E("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: V(ae, ["prevent"])
				}, [
					D("div", Dr, [D("h2", null, "Settle cash for " + I(i.value.number), 1), D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => f.open = !1
					}, "Cancel")]),
					D("p", null, [
						O("The stops say " + I(i.value.rider) + " collected ", 1),
						D("strong", null, I(L(q)(i.value.collected)), 1),
						t[17] ||= O(".", -1)
					]),
					D("div", Or, [D("label", kr, [t[18] ||= D("span", null, "Cash handed in", -1), B(D("input", {
						"onUpdate:modelValue": t[4] ||= (e) => f.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[z, f.cash_handed]])]), D("label", Ar, [D("span", null, "Note" + I(Math.abs(g.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), B(D("input", {
						"onUpdate:modelValue": t[5] ||= (e) => f.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(g.value) >= .005
					}, null, 8, jr), [[z, f.note]])])]),
					Math.abs(g.value) >= .005 ? (M(), E("p", Mr, I(g.value < 0 ? "Short by" : "Over by") + " " + I(L(q)(Math.abs(g.value))) + ". " + I(g.value < 0 ? `${i.value.rider} will owe this amount.` : `This amount will be owed to ${i.value.rider}.`) + " It goes on the rider's balance" + I(L(H).accounts ? " and is posted to Accounts (Employee advances)" : "") + ". ", 1)) : T("", !0),
					D("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, Nr)
				], 32)) : T("", !0),
				D("div", Pr, [a.value.length ? T("", !0) : (M(), E("p", Fr, "This run has no orders.")), (M(!0), E(s, null, F(a.value, (e, n) => (M(), E("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					D("div", Ir, [D("strong", null, I(n + 1) + ". " + I(e.order?.customer || "Order"), 1), D("span", { class: A(["dsp-badge", L(Tn)[e.status]]) }, I(L(wn)[e.status]), 3)]),
					D("p", null, [O(I(e.order?.number), 1), e.order?.phone ? (M(), E(s, { key: 0 }, [t[19] ||= O(" · ", -1), D("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, I(e.order.phone), 9, Lr)], 64)) : T("", !0)]),
					e.order?.address ? (M(), E("p", Rr, I(e.order.address), 1)) : T("", !0),
					D("p", zr, [(M(!0), E(s, null, F(e.order?.items || [], (e, t) => (M(), E(s, { key: t }, [O(I(t ? ", " : "") + I(e.quantity) + " x " + I(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (M(), E("p", Br, "To collect: " + I(L(q)(e.order?.due)), 1)) : e.status === "delivered" ? (M(), E("p", Vr, "Collected: " + I(L(q)(e.collected)), 1)) : T("", !0),
					e.note ? (M(), E("p", Hr, "Note: " + I(e.note), 1)) : T("", !0),
					d.id === e.id ? (M(), E("form", {
						key: 4,
						style: { "margin-top": "12px" },
						onSubmit: V(ne, ["prevent"])
					}, [
						D("div", Ur, [d.status === "delivered" ? (M(), E("label", Wr, [t[20] ||= D("span", null, "Cash collected", -1), B(D("input", {
							"onUpdate:modelValue": t[6] ||= (e) => d.collected = e,
							type: "number",
							min: "0",
							step: "0.01",
							inputmode: "decimal",
							class: "dsp-input dsp-num"
						}, null, 512), [[z, d.collected]])])) : T("", !0), D("label", Gr, [D("span", null, I(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), B(D("input", {
							"onUpdate:modelValue": t[7] ||= (e) => d.note = e,
							type: "text",
							class: "dsp-input",
							maxlength: "500",
							required: d.status !== "delivered"
						}, null, 8, Kr), [[z, d.note]])])]),
						d.status === "returned" ? (M(), E("p", qr, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : T("", !0),
						D("div", Jr, [D("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, I(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, Yr), D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[8] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : p.id === e.id ? (M(), E("form", {
						key: 5,
						style: { "margin-top": "12px" },
						onSubmit: V(oe, ["prevent"])
					}, [
						D("div", Xr, [D("label", Zr, [t[21] ||= D("span", null, "Cash really collected", -1), B(D("input", {
							"onUpdate:modelValue": t[9] ||= (e) => p.collected = e,
							type: "number",
							min: "0",
							step: "0.01",
							inputmode: "decimal",
							class: "dsp-input dsp-num",
							required: ""
						}, null, 512), [[z, p.collected]])]), D("label", Qr, [t[22] ||= D("span", null, "Why is it being corrected?", -1), B(D("input", {
							"onUpdate:modelValue": t[10] ||= (e) => p.note = e,
							type: "text",
							class: "dsp-input",
							maxlength: "500",
							required: ""
						}, null, 512), [[z, p.note]])])]),
						t[23] ||= D("p", {
							class: "dsp-muted dsp-small",
							style: { "margin-top": "8px" }
						}, " The payment recorded on the order is voided and the right amount is recorded in its place. ", -1),
						D("div", $r, [D("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, "Save correction", 8, ei), D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[11] ||= (e) => p.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && h.value ? (M(), E("div", ti, [
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => x(e, "delivered")
						}, "Delivered", 8, ni),
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => x(e, "failed")
						}, "Not delivered", 8, ri),
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => x(e, "returned")
						}, "Returned", 8, ii)
					])) : m.value && i.value.status === "open" ? (M(), E("div", ai, [D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => te(e)
					}, "Take off the run", 8, oi)])) : m.value && i.value.status === "out" && e.status === "delivered" ? (M(), E("div", si, [D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => C(e)
					}, "Wrong cash: correct it", 8, ci)])) : m.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (M(), E("div", li, [D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => re(e)
					}, "Marked by mistake: put back", 8, ui)])) : T("", !0)
				]))), 128))]),
				D("div", di, [
					D("h2", null, "Load sheet " + I(i.value.number), 1),
					D("p", null, [O(I(L(H).organization) + " · " + I(i.value.date) + " · Rider: " + I(i.value.rider), 1), i.value.vehicle ? (M(), E(s, { key: 0 }, [O(" · Vehicle: " + I(i.value.vehicle), 1)], 64)) : T("", !0)]),
					i.value.notes ? (M(), E("p", fi, "Note: " + I(i.value.notes), 1)) : T("", !0),
					D("div", pi, [D("table", mi, [
						t[26] ||= D("thead", null, [D("tr", null, [
							D("th", null, "#"),
							D("th", null, "Order"),
							D("th", null, "Customer"),
							D("th", null, "Address"),
							D("th", null, "Items"),
							D("th", { class: "dsp-num" }, "To collect"),
							D("th", null, "Received by (sign)")
						])], -1),
						D("tbody", null, [(M(!0), E(s, null, F(a.value, (e, n) => (M(), E("tr", { key: e.id }, [
							D("td", null, I(n + 1), 1),
							D("td", null, I(e.order?.number), 1),
							D("td", null, [O(I(e.order?.customer), 1), e.order?.phone ? (M(), E("div", hi, I(e.order.phone), 1)) : T("", !0)]),
							D("td", null, I(e.order?.address || ""), 1),
							D("td", null, [(M(!0), E(s, null, F(e.order?.items || [], (e, t) => (M(), E("div", { key: t }, I(e.quantity) + " x " + I(e.name), 1))), 128))]),
							D("td", gi, I(L(q)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[24] ||= D("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						D("tfoot", null, [D("tr", null, [
							D("td", _i, I(a.value.length) + " order(s)", 1),
							D("td", vi, I(L(q)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[25] ||= D("td", null, null, -1)
						])])
					])]),
					t[27] ||= D("div", { class: "dsp-sheet-foot" }, [
						D("span", null, "Loaded by"),
						D("span", null, "Rider"),
						D("span", null, "Cash received by")
					], -1)
				])
			], 64))], 64)) : T("", !0)
		]));
	}
}, bi = { style: { "margin-top": "16px" } }, xi = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Si = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, Ci = { class: "dsp-head" }, wi = { class: "dsp-grid" }, Ti = { class: "dsp-field" }, Ei = { class: "dsp-field" }, Di = { class: "dsp-field" }, Oi = ["value"], ki = { class: "dsp-field" }, Ai = { class: "dsp-head" }, ji = { class: "dsp-grid" }, Mi = { class: "dsp-field" }, Ni = { class: "dsp-field" }, Pi = { class: "dsp-field" }, Fi = {
	key: 4,
	class: "dsp-card",
	style: { "margin-bottom": "16px" }
}, Ii = { class: "dsp-head" }, Li = {
	key: 0,
	class: "dsp-neg"
}, Ri = { key: 1 }, zi = {
	key: 2,
	class: "dsp-muted"
}, Bi = { class: "dsp-grid" }, Vi = { class: "dsp-field" }, Hi = { class: "dsp-field" }, Ui = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Wi = ["disabled"], Gi = {
	key: 4,
	class: "dsp-table-wrap",
	style: { "margin-top": "16px" }
}, Ki = { class: "dsp-table" }, Q = { class: "dsp-num" }, qi = { class: "dsp-num" }, Ji = { class: "dsp-two" }, Yi = { class: "dsp-card" }, Xi = { class: "dsp-head" }, Zi = {
	key: 0,
	class: "dsp-muted"
}, Qi = {
	key: 1,
	class: "dsp-table-wrap"
}, $i = { class: "dsp-table" }, ea = { class: "dsp-num" }, ta = ["onClick"], na = ["onClick"], ra = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, ia = { class: "dsp-head" }, aa = {
	key: 0,
	class: "dsp-muted"
}, oa = {
	key: 1,
	class: "dsp-table-wrap"
}, sa = { class: "dsp-table" }, ca = ["onClick"], la = {
	__name: "People",
	setup(e) {
		let t = P(""), n = P(""), r = N({
			open: !1,
			id: null,
			name: "",
			phone: "",
			user_id: null,
			is_active: !0
		}), i = N({
			open: !1,
			id: null,
			name: "",
			plate: "",
			is_active: !0
		}), a = N({
			open: !1,
			id: null,
			entries: [],
			amount: "",
			note: "",
			busy: !1
		}), o = S(() => H.riders.find((e) => e.id === a.id) || null), c = {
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
			let o = await W(`riders/${e.id}/entries`);
			o.ok ? a.entries = o.data.entries : t.value = o.error;
		}
		async function d() {
			t.value = "", a.busy = !0;
			let e = await G(`riders/${a.id}/payment`, {
				amount: a.amount,
				note: a.note || null
			});
			a.busy = !1, e.ok ? (H.riders = e.data.riders, a.entries = e.data.entries, a.amount = String(Math.abs(Number(o.value?.balance || 0)) || ""), a.note = "", n.value = "Saved.") : t.value = e.error;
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
			let e = await G(r.id ? `riders/${r.id}` : "riders", {
				name: r.name,
				phone: r.phone || null,
				user_id: r.user_id || null,
				is_active: r.is_active
			});
			e.ok ? (H.riders = e.data.riders, r.open = !1, n.value = "Rider saved.") : t.value = e.error;
		}
		async function g() {
			t.value = "";
			let e = await G(i.id ? `vehicles/${i.id}` : "vehicles", {
				name: i.name,
				plate: i.plate || null,
				is_active: i.is_active
			});
			e.ok ? (H.vehicles = e.data.vehicles, i.open = !1, n.value = "Vehicle saved.") : t.value = e.error;
		}
		let _ = (e) => H.users.find((t) => t.id === e)?.name || "";
		return (e, v) => (M(), E("div", bi, [
			t.value ? (M(), E("p", xi, I(t.value), 1)) : T("", !0),
			n.value ? (M(), E("p", Si, I(n.value), 1)) : T("", !0),
			r.open ? (M(), E("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: V(h, ["prevent"])
			}, [
				D("div", Ci, [D("h2", null, I(r.id ? "Edit rider" : "New rider"), 1), D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				D("div", wi, [
					D("label", Ti, [v[14] ||= D("span", null, "Name", -1), B(D("input", {
						"onUpdate:modelValue": v[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[z, r.name]])]),
					D("label", Ei, [v[15] ||= D("span", null, "Phone (optional)", -1), B(D("input", {
						"onUpdate:modelValue": v[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[z, r.phone]])]),
					D("label", Di, [v[17] ||= D("span", null, "Signs in as (optional)", -1), B(D("select", {
						"onUpdate:modelValue": v[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [v[16] ||= D("option", { value: null }, "No login: the office marks the stops", -1), (M(!0), E(s, null, F(L(H).users, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(e.name), 9, Oi))), 128))], 512), [[R, r.user_id]])]),
					D("label", ki, [v[19] ||= D("span", null, "Status", -1), B(D("select", {
						"onUpdate:modelValue": v[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...v[18] ||= [D("option", { value: !0 }, "Active", -1), D("option", { value: !1 }, "Not active", -1)]], 512), [[R, r.is_active]])])
				]),
				v[20] ||= D("p", {
					class: "dsp-muted dsp-small",
					style: { "margin-top": "8px" }
				}, " To let a rider mark deliveries on their phone, create a user for them with the Rider role, then pick that user here. ", -1),
				v[21] ||= D("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save rider", -1)
			], 32)) : T("", !0),
			i.open ? (M(), E("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: V(g, ["prevent"])
			}, [
				D("div", Ai, [D("h2", null, I(i.id ? "Edit vehicle" : "New vehicle"), 1), D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				D("div", ji, [
					D("label", Mi, [v[22] ||= D("span", null, "Name", -1), B(D("input", {
						"onUpdate:modelValue": v[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[z, i.name]])]),
					D("label", Ni, [v[23] ||= D("span", null, "Number plate (optional)", -1), B(D("input", {
						"onUpdate:modelValue": v[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[z, i.plate]])]),
					D("label", Pi, [v[25] ||= D("span", null, "Status", -1), B(D("select", {
						"onUpdate:modelValue": v[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...v[24] ||= [D("option", { value: !0 }, "Active", -1), D("option", { value: !1 }, "Not active", -1)]], 512), [[R, i.is_active]])])
				]),
				v[26] ||= D("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : T("", !0),
			a.open && o.value ? (M(), E("div", Fi, [
				D("div", Ii, [D("h2", null, "Balance of " + I(o.value.name), 1), D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[9] ||= (e) => a.open = !1
				}, "Close")]),
				f(o.value) ? (M(), E("p", Li, I(o.value.name) + " owes " + I(L(q)(o.value.balance)) + ".", 1)) : p(o.value) ? (M(), E("p", Ri, I(o.value.name) + " is owed " + I(L(q)(Math.abs(Number(o.value.balance)))) + ".", 1)) : (M(), E("p", zi, "Nothing is owed either way.")),
				f(o.value) || p(o.value) ? (M(), E("form", {
					key: 3,
					style: { "margin-top": "12px" },
					onSubmit: V(d, ["prevent"])
				}, [
					D("div", Bi, [D("label", Vi, [D("span", null, I(f(o.value) ? "Cash the rider pays back now" : "Cash paid to the rider now"), 1), B(D("input", {
						"onUpdate:modelValue": v[10] ||= (e) => a.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[z, a.amount]])]), D("label", Hi, [v[27] ||= D("span", null, "Note (optional)", -1), B(D("input", {
						"onUpdate:modelValue": v[11] ||= (e) => a.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500"
					}, null, 512), [[z, a.note]])])]),
					L(H).accounts ? (M(), E("p", Ui, "Posted to Accounts: Cash in hand and Employee advances.")) : T("", !0),
					D("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: a.busy
					}, I(f(o.value) ? "Record cash received" : "Record cash paid"), 9, Wi)
				], 32)) : T("", !0),
				a.entries.length ? (M(), E("div", Gi, [D("table", Ki, [v[28] ||= D("thead", null, [D("tr", null, [
					D("th", null, "Date"),
					D("th", null, "What"),
					D("th", null, "Run"),
					D("th", null, "Note"),
					D("th", { class: "dsp-num" }, "Rider owes"),
					D("th", { class: "dsp-num" }, "Rider is owed")
				])], -1), D("tbody", null, [(M(!0), E(s, null, F(a.entries, (e) => (M(), E("tr", { key: e.id }, [
					D("td", null, I(e.date), 1),
					D("td", null, I(c[e.kind] || e.kind), 1),
					D("td", null, I(e.run || ""), 1),
					D("td", null, I(e.note || ""), 1),
					D("td", Q, I(Number(e.amount) > 0 ? L(q)(e.amount) : ""), 1),
					D("td", qi, I(Number(e.amount) < 0 ? L(q)(Math.abs(Number(e.amount))) : ""), 1)
				]))), 128))])])])) : T("", !0)
			])) : T("", !0),
			D("div", Ji, [D("div", Yi, [D("div", Xi, [v[29] ||= D("h2", null, "Riders", -1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[12] ||= (e) => l()
			}, "Add rider")]), L(H).riders.length ? (M(), E("div", Qi, [D("table", $i, [v[30] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Name"),
				D("th", null, "Phone"),
				D("th", null, "Signs in as"),
				D("th", null, "Status"),
				D("th", { class: "dsp-num" }, "Balance"),
				D("th")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(L(H).riders, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, I(e.name), 1),
				D("td", null, I(e.phone || ""), 1),
				D("td", null, I(e.user_id ? _(e.user_id) : ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, I(e.is_active ? "Active" : "Not active"), 3)]),
				D("td", ea, [D("button", {
					type: "button",
					class: A(["dsp-link", { "dsp-neg": f(e) }]),
					onClick: (t) => u(e)
				}, I(f(e) ? `Owes ${L(q)(e.balance)}` : p(e) ? `Owed ${L(q)(Math.abs(Number(e.balance)))}` : "Nothing owed"), 11, ta)]),
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => l(e)
				}, "Edit", 8, na)])
			]))), 128))])])])) : (M(), E("p", Zi, "No riders yet."))]), D("div", ra, [D("div", ia, [v[31] ||= D("h2", null, "Vehicles", -1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[13] ||= (e) => m()
			}, "Add vehicle")]), L(H).vehicles.length ? (M(), E("div", oa, [D("table", sa, [v[32] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Name"),
				D("th", null, "Number plate"),
				D("th", null, "Status"),
				D("th")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(L(H).vehicles, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, I(e.name), 1),
				D("td", null, I(e.plate || ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, I(e.is_active ? "Active" : "Not active"), 3)]),
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => m(e)
				}, "Edit", 8, ca)])
			]))), 128))])])])) : (M(), E("p", aa, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, ua = { class: "dsp" }, da = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, fa = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, pa = ["aria-current", "onClick"], ma = {
	key: 2,
	class: "dsp-muted"
}, ha = {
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
		H.dataUrl = i.dataUrl, H.actionUrl = i.actionUrl, H.currency = i.currency, H.organization = i.organization;
		let a = S(() => [{
			name: "runs",
			label: H.can.manage ? "Runs" : "My runs"
		}, ...H.can.manage ? [{
			name: "riders",
			label: "Riders and vehicles"
		}] : []]), o = P("runs"), c = P(null), l = P("");
		function u() {
			let e = window.location.hash.replace(/^#\/?/, ""), t = e.match(/^run\/(\d+)$/);
			if (t) {
				o.value = "runs", c.value = Number(t[1]);
				return;
			}
			c.value = null;
			let n = e === "new" ? H.can.manage : a.value.some((t) => t.name === e);
			o.value = n ? e : "runs";
		}
		function d(e) {
			window.history.replaceState(null, "", `#${e}`), u();
		}
		return j(async () => {
			let e = await K();
			e.ok || (l.value = e.error), u(), window.addEventListener("hashchange", u);
		}), ot(() => window.removeEventListener("hashchange", u)), (i, u) => (M(), E(s, null, [k(L(r), { title: e.title }, null, 8, ["title"]), k(L(t), null, {
			default: vn(() => [D("div", ua, [
				k(L(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (M(), E("p", da, I(l.value), 1)) : T("", !0),
				L(H).ready ? (M(), E(s, { key: 1 }, [a.value.length > 1 ? (M(), E("nav", fa, [(M(!0), E(s, null, F(a.value, (e) => (M(), E("button", {
					key: e.name,
					type: "button",
					class: A(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, I(e.label), 11, pa))), 128))])) : T("", !0), c.value ? (M(), w(yi, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (M(), w(Z, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (M(), w(la, { key: 3 })) : (M(), w(zn, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? T("", !0) : (M(), E("p", ma, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function $(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", ha);
}
export { $ as default };
