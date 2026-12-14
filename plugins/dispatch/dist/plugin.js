var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: ee, camelize: S, capitalize: C, cloneVNode: w, compatUtils: te, compile: ne, computed: T, createApp: re, createBlock: E, createCommentVNode: D, createElementBlock: O, createElementVNode: k, createHydrationRenderer: ie, createPropsRestProxy: ae, createRenderer: oe, createSSRApp: A, createSlots: se, createStaticVNode: ce, createTextVNode: j, createVNode: M, customRef: le, defineAsyncComponent: ue, defineComponent: de, defineCustomElement: fe, defineEmits: pe, defineExpose: me, defineModel: he, defineOptions: ge, defineProps: _e, defineSSRCustomElement: ve, defineSlots: ye, devtools: be, effect: xe, effectScope: Se, getCurrentInstance: Ce, getCurrentScope: we, getCurrentWatcher: Te, getTransitionRawChildren: Ee, guardReactiveProps: De, h: Oe, handleError: ke, hasInjectionContext: Ae, hydrate: je, hydrateOnIdle: Me, hydrateOnInteraction: Ne, hydrateOnMediaQuery: Pe, hydrateOnVisible: Fe, initCustomFormatter: Ie, initDirectivesForSSR: Le, inject: Re, isMemoSame: ze, isProxy: Be, isReactive: Ve, isReadonly: He, isRef: Ue, isRuntimeOnly: We, isShallow: Ge, isVNode: Ke, markRaw: qe, mergeDefaults: Je, mergeModels: Ye, mergeProps: Xe, nextTick: Ze, nodeOps: Qe, normalizeClass: N, normalizeProps: $e, normalizeStyle: et, onActivated: tt, onBeforeMount: nt, onBeforeUnmount: rt, onBeforeUpdate: it, onDeactivated: at, onErrorCaptured: ot, onMounted: P, onRenderTracked: st, onRenderTriggered: ct, onScopeDispose: lt, onServerPrefetch: ut, onUnmounted: dt, onUpdated: ft, onWatcherCleanup: pt, openBlock: F, patchProp: mt, popScopeId: ht, provide: gt, proxyRefs: _t, pushScopeId: vt, queuePostFlushCb: yt, reactive: I, readonly: bt, ref: L, registerRuntimeCompiler: xt, render: St, renderList: R, renderSlot: Ct, resolveComponent: wt, resolveDirective: Tt, resolveDynamicComponent: Et, resolveFilter: Dt, resolveTransitionHooks: Ot, setBlockTracking: kt, setDevtoolsHook: At, setTransitionHooks: jt, shallowReactive: Mt, shallowReadonly: Nt, shallowRef: Pt, ssrContextKey: Ft, ssrUtils: It, stop: Lt, toDisplayString: z, toHandlerKey: Rt, toHandlers: zt, toRaw: Bt, toRef: Vt, toRefs: Ht, toValue: Ut, transformVNodeArgs: Wt, triggerRef: Gt, unref: B, useAttrs: Kt, useCssModule: qt, useCssVars: Jt, useHost: Yt, useId: Xt, useModel: Zt, useSSRContext: Qt, useShadowRoot: $t, useSlots: en, useTemplateRef: tn, useTransitionState: nn, vModelCheckbox: V, vModelDynamic: rn, vModelRadio: an, vModelSelect: H, vModelText: U, vShow: on, version: sn, warn: cn, watch: ln, watchEffect: un, watchPostEffect: dn, watchSyncEffect: fn, withAsyncContext: pn, withCtx: mn, withDefaults: hn, withDirectives: W, withKeys: gn, withMemo: _n, withModifiers: G, withScopeId: vn } = window.Inventoros.Vue, K = I({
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
}), yn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function q(e, t, n) {
	try {
		let r = yn(), i = await fetch(t, {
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
function J(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return q("GET", `${K.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function Y(e, t = {}) {
	return q("POST", `${K.actionUrl}/${e}`, t);
}
async function X() {
	let e = await J("boot");
	return e.ok && (K.riders = e.data.riders, K.vehicles = e.data.vehicles, K.users = e.data.users || [], K.can = e.data.can, K.accounts = !!e.data.accounts, K.today = e.data.today, K.ready = !0), e;
}
function Z(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: K.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
var Q = {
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
		let n = t, r = L("active"), i = L([]), a = L(""), o = L(!0);
		async function c() {
			o.value = !0, a.value = "";
			let e = await J("runs", { status: r.value });
			o.value = !1, e.ok ? i.value = e.data.runs : a.value = e.error;
		}
		let l = () => K.riders.filter((e) => e.is_active).length;
		return ln(r, c), P(c), (e, t) => (F(), O("div", null, [
			k("div", Cn, [k("label", wn, [t[4] ||= k("span", null, "Show", -1), W(k("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				k("option", { value: "active" }, "Loading and out for delivery", -1),
				k("option", { value: "settled" }, "Settled", -1),
				k("option", { value: "all" }, "All runs", -1)
			]], 512), [[H, r.value]])]), B(K).can.manage && l() ? (F(), O("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : D("", !0)]),
			a.value ? (F(), O("p", Tn, z(a.value), 1)) : D("", !0),
			B(K).can.manage && !l() ? (F(), O("div", En, [
				t[5] ||= k("h2", null, "Add a rider first", -1),
				t[6] ||= k("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (F(), O("div", Dn, [o.value ? (F(), O("p", On, "Loading...")) : i.value.length ? (F(), O("div", An, [k("table", jn, [t[7] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Run"),
				k("th", null, "Date"),
				k("th", null, "Rider"),
				k("th", null, "Vehicle"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Stops"),
				k("th", { class: "dsp-num" }, "Left"),
				k("th", { class: "dsp-num" }, "Cash collected")
			])], -1), k("tbody", null, [(F(!0), O(s, null, R(i.value, (e) => (F(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, z(e.number), 9, Mn)]),
				k("td", null, z(e.date), 1),
				k("td", null, z(e.rider), 1),
				k("td", null, z(e.vehicle || ""), 1),
				k("td", null, [k("span", { class: N(["dsp-badge", B(bn)[e.status]]) }, z(B(Q)[e.status]), 3)]),
				k("td", Nn, z(e.stops), 1),
				k("td", Pn, z(e.pending), 1),
				k("td", Fn, z(B(Z)(e.collected)), 1)
			]))), 128))])])])) : (F(), O("p", kn, z(B(K).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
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
		let n = e, r = t, i = T(() => K.riders.filter((e) => e.is_active)), a = T(() => K.vehicles.filter((e) => e.is_active)), o = I({
			date: K.today,
			rider_id: i.value[0]?.id ?? null,
			vehicle_id: null,
			notes: ""
		}), c = L([]), l = L([]), u = L(""), d = L(""), f = L(!0), p = L(!1), m = T(() => {
			let e = u.value.trim().toLowerCase();
			return e ? c.value.filter((t) => `${t.number} ${t.customer || ""} ${t.address || ""}`.toLowerCase().includes(e)) : c.value;
		}), h = T(() => c.value.filter((e) => l.value.includes(e.id))), g = T(() => h.value.reduce((e, t) => e + Number(t.due || 0), 0)), _ = T(() => m.value.length > 0 && m.value.every((e) => l.value.includes(e.id)));
		function v() {
			let e = m.value.map((e) => e.id);
			l.value = _.value ? l.value.filter((t) => !e.includes(t)) : [.../* @__PURE__ */ new Set([...l.value, ...e])];
		}
		async function y() {
			let e = await J("orders");
			f.value = !1, e.ok ? c.value = e.data.orders : d.value = e.error;
		}
		async function b() {
			d.value = "", p.value = !0;
			let e = n.runId ? await Y(`runs/${n.runId}/orders`, { order_ids: l.value }) : await Y("runs", {
				date: o.date,
				rider_id: o.rider_id,
				vehicle_id: o.vehicle_id || null,
				notes: o.notes || null,
				order_ids: l.value
			});
			p.value = !1, e.ok ? r("saved", e.data.run.id) : d.value = e.error;
		}
		return P(y), (t, n) => (F(), O("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: G(b, ["prevent"])
		}, [
			k("div", Ln, [k("h2", null, z(e.runId ? "Add orders to the run" : "New run"), 1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? D("", !0) : (F(), O("div", Rn, [
				k("label", zn, [n[7] ||= k("span", null, "Date", -1), W(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[U, o.date]])]),
				k("label", Bn, [n[8] ||= k("span", null, "Rider", -1), W(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(F(!0), O(s, null, R(i.value, (e) => (F(), O("option", {
					key: e.id,
					value: e.id
				}, z(e.name), 9, Vn))), 128))], 512), [[H, o.rider_id]])]),
				k("label", Hn, [n[10] ||= k("span", null, "Vehicle (optional)", -1), W(k("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= k("option", { value: null }, "None", -1), (F(!0), O(s, null, R(a.value, (e) => (F(), O("option", {
					key: e.id,
					value: e.id
				}, z(e.name) + z(e.plate ? ` (${e.plate})` : ""), 9, Un))), 128))], 512), [[H, o.vehicle_id]])]),
				k("label", Wn, [n[11] ||= k("span", null, "Note (optional)", -1), W(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[U, o.notes]])])
			])),
			n[19] ||= k("h3", null, "Orders to send", -1),
			f.value ? (F(), O("p", Gn, "Loading...")) : c.value.length ? (F(), O(s, { key: 3 }, [k("label", qn, [n[12] ||= k("span", null, "Find an order", -1), W(k("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[U, u.value]])]), k("div", Jn, [k("table", Yn, [k("thead", null, [k("tr", null, [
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
			])]), k("tbody", null, [(F(!0), O(s, null, R(m.value, (e) => (F(), O("tr", { key: e.id }, [
				k("td", null, [W(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, Zn), [[V, l.value]])]),
				k("td", null, z(e.number), 1),
				k("td", null, [j(z(e.customer), 1), e.phone ? (F(), O("div", Qn, z(e.phone), 1)) : D("", !0)]),
				k("td", null, z(e.address || ""), 1),
				k("td", null, z(e.status), 1),
				k("td", $n, z(e.items_count), 1),
				k("td", er, z(B(Z)(e.due)), 1)
			]))), 128))])])])], 64)) : (F(), O("p", Kn, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (F(), O("p", tr, z(d.value), 1)) : D("", !0),
			k("div", nr, [k("span", null, z(l.value.length) + " selected, " + z(B(Z)(g.value)) + " to collect", 1), k("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, z(e.runId ? "Add to run" : "Create run"), 9, rr)])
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
}, Xr = { class: "dsp-muted dsp-small" }, Zr = {
	key: 1,
	class: "dsp-due"
}, Qr = {
	key: 2,
	class: "dsp-due"
}, $r = {
	key: 3,
	class: "dsp-neg"
}, ei = {
	key: 4,
	class: "dsp-muted"
}, ti = { class: "dsp-grid" }, ni = {
	key: 0,
	class: "dsp-field"
}, ri = {
	key: 1,
	class: "dsp-field"
}, ii = ["value"], ai = {
	key: 2,
	class: "dsp-field"
}, oi = { class: "dsp-field" }, si = ["required"], ci = {
	class: "dsp-check",
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, li = {
	key: 0,
	style: { "margin-top": "8px" }
}, ui = {
	class: "dsp-grid",
	style: { "margin-top": "8px" }
}, di = ["onUpdate:modelValue", "max"], fi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, pi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, mi = { class: "dsp-stop-actions" }, hi = ["disabled"], gi = { class: "dsp-grid" }, _i = { class: "dsp-field" }, vi = { class: "dsp-field" }, yi = ["value"], bi = {
	key: 0,
	class: "dsp-field"
}, xi = { class: "dsp-field" }, Si = { class: "dsp-stop-actions" }, Ci = ["disabled"], wi = {
	key: 7,
	class: "dsp-stop-actions"
}, Ti = ["onClick"], Ei = ["onClick"], Di = ["onClick"], Oi = {
	key: 8,
	class: "dsp-stop-actions"
}, ki = ["disabled", "onClick"], Ai = {
	key: 9,
	class: "dsp-stop-actions"
}, ji = ["disabled", "onClick"], Mi = {
	key: 10,
	class: "dsp-stop-actions"
}, Ni = ["disabled", "onClick"], Pi = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, Fi = { key: 0 }, Ii = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, Li = { class: "dsp-table" }, Ri = {
	key: 0,
	class: "dsp-small"
}, zi = { class: "dsp-num" }, Bi = { colspan: "5" }, Vi = { class: "dsp-num" }, Hi = {
	__name: "RunDetail",
	props: { id: {
		type: Number,
		required: !0
	} },
	emits: ["back"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = L(null), a = L([]), o = L(""), c = L(""), l = L(!1), u = L(!1), d = I({
			id: null,
			status: "delivered",
			collected: "",
			method: "cash",
			reference: "",
			note: "",
			partial: !1,
			refused: {}
		}), f = I({
			open: !1,
			cash_handed: "",
			note: ""
		}), p = I({
			id: null,
			collected: "",
			method: "cash",
			reference: "",
			note: ""
		}), m = I({
			open: !1,
			rider_id: "",
			vehicle_id: ""
		}), h = {
			cash: "Cash",
			bank_transfer: "Bank transfer",
			cheque: "Cheque"
		}, g = T(() => K.can.manage), _ = T(() => i.value?.status === "out" && (K.can.manage || K.can.deliver)), v = T(() => Number(f.cash_handed || 0) - Number(i.value?.cash || 0)), y = T(() => Number(i.value?.collected || 0) - Number(i.value?.cash || 0)), b = T(() => i.value?.status === "out" && i.value.pending === i.value.stops), x = T(() => K.riders.filter((e) => e.is_active && e.id !== i.value?.rider_id)), ee = T(() => K.vehicles.filter((e) => e.is_active));
		function S(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function C() {
			let e = await J(`runs/${n.id}`);
			e.ok ? S(e.data) : o.value = e.error;
		}
		async function w(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await Y(e, t);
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
				partial: !1,
				refused: {}
			});
		}
		async function se() {
			await w(`stops/${d.id}/result`, {
				status: d.status,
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
		async function ce(e) {
			await w(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function M() {
			o.value = "", c.value = "", Object.assign(f, {
				open: !0,
				cash_handed: String(Number(i.value.cash || 0)),
				note: ""
			});
		}
		async function le() {
			await w(`runs/${n.id}/settle`, {
				cash_handed: f.cash_handed,
				note: f.note || null
			}, "Run settled.") && (f.open = !1, X());
		}
		function ue(e) {
			o.value = "", c.value = "", d.id = null, Object.assign(p, {
				id: e.id,
				collected: String(Number(e.collected || 0)),
				method: e.method || "cash",
				reference: "",
				note: ""
			});
		}
		async function de() {
			await w(`stops/${p.id}/correct`, {
				collected: p.collected === "" ? 0 : p.collected,
				method: p.method,
				reference: p.method === "cash" ? null : p.reference || null,
				note: p.note
			}, "Payment corrected. The order payment was replaced.") && (p.id = null);
		}
		function fe() {
			l.value = !1, c.value = "Orders added.", C();
		}
		let pe = () => window.print();
		return P(C), (e, t) => (F(), O("div", ar, [
			k("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (F(), O("p", or, z(o.value), 1)) : D("", !0),
			c.value ? (F(), O("p", sr, z(c.value), 1)) : D("", !0),
			!i.value && !o.value ? (F(), O("p", cr, "Loading...")) : D("", !0),
			i.value ? (F(), O(s, { key: 3 }, [l.value ? (F(), E(ir, {
				key: 0,
				"run-id": i.value.id,
				onSaved: fe,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (F(), O(s, { key: 1 }, [
				k("div", lr, [k("h2", ur, [j(z(i.value.number) + " ", 1), k("span", { class: N(["dsp-badge", B(bn)[i.value.status]]) }, z(B(Q)[i.value.status]), 3)]), k("div", dr, [
					k("button", {
						type: "button",
						class: "dsp-btn",
						onClick: pe
					}, "Print load sheet"),
					g.value && i.value.status === "open" ? (F(), O(s, { key: 0 }, [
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
					g.value && i.value.status === "out" && !f.open && !m.open ? (F(), O(s, { key: 1 }, [b.value ? (F(), O("button", {
						key: 0,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: re
					}, "Call back", 8, mr)) : D("", !0), i.value.pending > 0 ? (F(), O("button", {
						key: 1,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: ie
					}, "Hand over", 8, hr)) : D("", !0)], 64)) : D("", !0),
					g.value && i.value.status === "out" && !f.open ? (F(), O("button", {
						key: 2,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: M
					}, " Settle cash ", 8, gr)) : D("", !0)
				])]),
				k("div", _r, [
					k("div", vr, [
						t[20] ||= k("span", null, "Rider", -1),
						k("strong", null, z(i.value.rider), 1),
						k("small", null, z(i.value.vehicle || "No vehicle") + " · " + z(i.value.date), 1)
					]),
					k("div", yr, [
						t[21] ||= k("span", null, "Stops", -1),
						k("strong", null, z(i.value.stops), 1),
						k("small", null, z(i.value.delivered) + " delivered, " + z(i.value.failed + i.value.returned) + " not, " + z(i.value.pending) + " left", 1)
					]),
					k("div", br, [t[22] ||= k("span", null, "Still to collect", -1), k("strong", null, z(B(Z)(i.value.to_collect)), 1)]),
					k("div", xr, [
						t[23] ||= k("span", null, "Cash collected", -1),
						k("strong", null, z(B(Z)(i.value.cash)), 1),
						y.value > 0 ? (F(), O("small", Sr, "plus " + z(B(Z)(y.value)) + " by bank or cheque", 1)) : D("", !0)
					]),
					i.value.status === "settled" ? (F(), O("div", Cr, [
						t[24] ||= k("span", null, "Cash handed in", -1),
						k("strong", null, z(B(Z)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (F(), O("small", Tr, "Matches")) : (F(), O("small", wr, z(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + z(B(Z)(Math.abs(Number(i.value.difference)))), 1))
					])) : D("", !0)
				]),
				i.value.status === "out" && g.value && i.value.pending > 0 ? (F(), O("p", Er, " Mark all " + z(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : D("", !0),
				i.value.settle_note ? (F(), O("p", Dr, "Settlement note: " + z(i.value.settle_note), 1)) : D("", !0),
				m.open ? (F(), O("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: G(ae, ["prevent"])
				}, [
					k("div", Or, [k("h2", null, "Hand " + z(i.value.number) + " over to another rider", 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => m.open = !1
					}, "Cancel")]),
					b.value ? (F(), O("p", kr, "No stop is marked yet, so the whole run moves to the new rider.")) : (F(), O("p", Ar, z(i.value.rider) + " keeps this run with the " + z(i.value.stops - i.value.pending) + " stop(s) already marked, to settle that cash. The " + z(i.value.pending) + " stop(s) still to deliver move to a new run for the new rider. ", 1)),
					x.value.length ? D("", !0) : (F(), O("p", jr, "There is no other active rider. Add one under Riders and vehicles.")),
					k("div", Mr, [k("label", Nr, [t[26] ||= k("span", null, "New rider", -1), W(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => m.rider_id = e,
						class: "dsp-input",
						required: ""
					}, [t[25] ||= k("option", {
						value: "",
						disabled: ""
					}, "Choose a rider", -1), (F(!0), O(s, null, R(x.value, (e) => (F(), O("option", {
						key: e.id,
						value: e.id
					}, z(e.name), 9, Pr))), 128))], 512), [[H, m.rider_id]])]), k("label", Fr, [t[28] ||= k("span", null, "Vehicle", -1), W(k("select", {
						"onUpdate:modelValue": t[5] ||= (e) => m.vehicle_id = e,
						class: "dsp-input"
					}, [t[27] ||= k("option", { value: "" }, "No vehicle", -1), (F(!0), O(s, null, R(ee.value, (e) => (F(), O("option", {
						key: e.id,
						value: e.id
					}, z(e.name) + z(e.plate ? ` (${e.plate})` : ""), 9, Ir))), 128))], 512), [[H, m.vehicle_id]])])]),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value || !m.rider_id
					}, "Hand over", 8, Lr)
				], 32)) : D("", !0),
				f.open ? (F(), O("form", {
					key: 3,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: G(le, ["prevent"])
				}, [
					k("div", Rr, [k("h2", null, "Settle cash for " + z(i.value.number), 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[6] ||= (e) => f.open = !1
					}, "Cancel")]),
					k("p", null, [
						j(" The stops say " + z(i.value.rider) + " collected ", 1),
						k("strong", null, z(B(Z)(i.value.cash)), 1),
						t[29] ||= j(" in cash. ", -1),
						y.value > 0 ? (F(), O(s, { key: 0 }, [j("Another " + z(B(Z)(y.value)) + " was paid by bank transfer or cheque and is not counted here.", 1)], 64)) : D("", !0)
					]),
					k("div", zr, [k("label", Br, [t[30] ||= k("span", null, "Cash handed in", -1), W(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => f.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[U, f.cash_handed]])]), k("label", Vr, [k("span", null, "Note" + z(Math.abs(v.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), W(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => f.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(v.value) >= .005
					}, null, 8, Hr), [[U, f.note]])])]),
					Math.abs(v.value) >= .005 ? (F(), O("p", Ur, z(v.value < 0 ? "Short by" : "Over by") + " " + z(B(Z)(Math.abs(v.value))) + ". " + z(v.value < 0 ? `${i.value.rider} will owe this amount.` : `This amount will be owed to ${i.value.rider}.`) + " It goes on the rider's balance" + z(B(K).accounts ? " and is posted to Accounts (Employee advances)" : "") + ". ", 1)) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, Wr)
				], 32)) : D("", !0),
				k("div", Gr, [a.value.length ? D("", !0) : (F(), O("p", Kr, "This run has no orders.")), (F(!0), O(s, null, R(a.value, (e, n) => (F(), O("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					k("div", qr, [k("strong", null, z(n + 1) + ". " + z(e.order?.customer || "Order"), 1), k("span", { class: N(["dsp-badge", B(Sn)[e.status]]) }, z(B(xn)[e.status]), 3)]),
					k("p", null, [j(z(e.order?.number), 1), e.order?.phone ? (F(), O(s, { key: 0 }, [t[31] ||= j(" · ", -1), k("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, z(e.order.phone), 9, Jr)], 64)) : D("", !0)]),
					e.order?.address ? (F(), O("p", Yr, z(e.order.address), 1)) : D("", !0),
					k("p", Xr, [(F(!0), O(s, null, R(e.order?.items || [], (e, t) => (F(), O(s, { key: t }, [j(z(t ? ", " : "") + z(e.quantity) + " x " + z(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (F(), O("p", Zr, "To collect: " + z(B(Z)(e.order?.due)), 1)) : e.status === "delivered" ? (F(), O("p", Qr, [j(" Collected: " + z(B(Z)(e.collected)), 1), Number(e.collected) > 0 && e.method !== "cash" ? (F(), O(s, { key: 0 }, [j(" (" + z(h[e.method] || e.method) + ")", 1)], 64)) : D("", !0)])) : D("", !0),
					e.refused ? (F(), O("p", $r, "Not taken: " + z(e.refused) + ". A return is waiting under Returns.", 1)) : D("", !0),
					e.note ? (F(), O("p", ei, "Note: " + z(e.note), 1)) : D("", !0),
					d.id === e.id ? (F(), O("form", {
						key: 5,
						style: { "margin-top": "12px" },
						onSubmit: G(se, ["prevent"])
					}, [
						k("div", ti, [
							d.status === "delivered" ? (F(), O("label", ni, [t[32] ||= k("span", null, "Amount collected", -1), W(k("input", {
								"onUpdate:modelValue": t[9] ||= (e) => d.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num"
							}, null, 512), [[U, d.collected]])])) : D("", !0),
							d.status === "delivered" ? (F(), O("label", ri, [t[33] ||= k("span", null, "Paid by", -1), W(k("select", {
								"onUpdate:modelValue": t[10] ||= (e) => d.method = e,
								class: "dsp-input"
							}, [(F(), O(s, null, R(h, (e, t) => k("option", {
								key: t,
								value: t
							}, z(e), 9, ii)), 64))], 512), [[H, d.method]])])) : D("", !0),
							d.status === "delivered" && d.method !== "cash" ? (F(), O("label", ai, [k("span", null, z(d.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), W(k("input", {
								"onUpdate:modelValue": t[11] ||= (e) => d.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[U, d.reference]])])) : D("", !0),
							k("label", oi, [k("span", null, z(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), W(k("input", {
								"onUpdate:modelValue": t[12] ||= (e) => d.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: d.status !== "delivered"
							}, null, 8, si), [[U, d.note]])])
						]),
						d.status === "delivered" ? (F(), O(s, { key: 0 }, [
							k("label", ci, [W(k("input", {
								"onUpdate:modelValue": t[13] ||= (e) => d.partial = e,
								type: "checkbox"
							}, null, 512), [[V, d.partial]]), t[34] ||= k("span", null, "The customer did not take everything", -1)]),
							d.partial ? (F(), O("div", li, [t[35] ||= k("p", { class: "dsp-muted dsp-small" }, "How many of each were NOT taken? Change the amount collected to what was really paid.", -1), k("div", ui, [(F(!0), O(s, null, R(e.order?.items || [], (e) => (F(), O("label", {
								key: e.id,
								class: "dsp-field"
							}, [k("span", null, z(e.name) + " (of " + z(e.quantity) + ")", 1), W(k("input", {
								"onUpdate:modelValue": (t) => d.refused[e.id] = t,
								type: "number",
								min: "0",
								max: e.quantity,
								step: "1",
								inputmode: "numeric",
								class: "dsp-input dsp-num",
								placeholder: "0"
							}, null, 8, di), [[U, d.refused[e.id]]])]))), 128))])])) : D("", !0),
							d.method === "cash" ? D("", !0) : (F(), O("p", fi, " This amount is recorded on the order but is not counted in the cash you hand in. "))
						], 64)) : D("", !0),
						d.status === "returned" ? (F(), O("p", pi, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : D("", !0),
						k("div", mi, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, z(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, hi), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[14] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : p.id === e.id ? (F(), O("form", {
						key: 6,
						style: { "margin-top": "12px" },
						onSubmit: G(de, ["prevent"])
					}, [
						k("div", gi, [
							k("label", _i, [t[36] ||= k("span", null, "Amount really collected", -1), W(k("input", {
								"onUpdate:modelValue": t[15] ||= (e) => p.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num",
								required: ""
							}, null, 512), [[U, p.collected]])]),
							k("label", vi, [t[37] ||= k("span", null, "Paid by", -1), W(k("select", {
								"onUpdate:modelValue": t[16] ||= (e) => p.method = e,
								class: "dsp-input"
							}, [(F(), O(s, null, R(h, (e, t) => k("option", {
								key: t,
								value: t
							}, z(e), 9, yi)), 64))], 512), [[H, p.method]])]),
							p.method === "cash" ? D("", !0) : (F(), O("label", bi, [k("span", null, z(p.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), W(k("input", {
								"onUpdate:modelValue": t[17] ||= (e) => p.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[U, p.reference]])])),
							k("label", xi, [t[38] ||= k("span", null, "Why is it being corrected?", -1), W(k("input", {
								"onUpdate:modelValue": t[18] ||= (e) => p.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: ""
							}, null, 512), [[U, p.note]])])
						]),
						t[39] ||= k("p", {
							class: "dsp-muted dsp-small",
							style: { "margin-top": "8px" }
						}, " The payment recorded on the order is voided and the right amount is recorded in its place. ", -1),
						k("div", Si, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, "Save correction", 8, Ci), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[19] ||= (e) => p.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && _.value ? (F(), O("div", wi, [
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => A(e, "delivered")
						}, "Delivered", 8, Ti),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "failed")
						}, "Not delivered", 8, Ei),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "returned")
						}, "Returned", 8, Di)
					])) : g.value && i.value.status === "open" ? (F(), O("div", Oi, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => oe(e)
					}, "Take off the run", 8, ki)])) : g.value && i.value.status === "out" && e.status === "delivered" ? (F(), O("div", Ai, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ue(e)
					}, "Wrong amount or method: correct it", 8, ji)])) : g.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (F(), O("div", Mi, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ce(e)
					}, "Marked by mistake: put back", 8, Ni)])) : D("", !0)
				]))), 128))]),
				k("div", Pi, [
					k("h2", null, "Load sheet " + z(i.value.number), 1),
					k("p", null, [j(z(B(K).organization) + " · " + z(i.value.date) + " · Rider: " + z(i.value.rider), 1), i.value.vehicle ? (F(), O(s, { key: 0 }, [j(" · Vehicle: " + z(i.value.vehicle), 1)], 64)) : D("", !0)]),
					i.value.notes ? (F(), O("p", Fi, "Note: " + z(i.value.notes), 1)) : D("", !0),
					k("div", Ii, [k("table", Li, [
						t[42] ||= k("thead", null, [k("tr", null, [
							k("th", null, "#"),
							k("th", null, "Order"),
							k("th", null, "Customer"),
							k("th", null, "Address"),
							k("th", null, "Items"),
							k("th", { class: "dsp-num" }, "To collect"),
							k("th", null, "Received by (sign)")
						])], -1),
						k("tbody", null, [(F(!0), O(s, null, R(a.value, (e, n) => (F(), O("tr", { key: e.id }, [
							k("td", null, z(n + 1), 1),
							k("td", null, z(e.order?.number), 1),
							k("td", null, [j(z(e.order?.customer), 1), e.order?.phone ? (F(), O("div", Ri, z(e.order.phone), 1)) : D("", !0)]),
							k("td", null, z(e.order?.address || ""), 1),
							k("td", null, [(F(!0), O(s, null, R(e.order?.items || [], (e, t) => (F(), O("div", { key: t }, z(e.quantity) + " x " + z(e.name), 1))), 128))]),
							k("td", zi, z(B(Z)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[40] ||= k("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						k("tfoot", null, [k("tr", null, [
							k("td", Bi, z(a.value.length) + " order(s)", 1),
							k("td", Vi, z(B(Z)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[41] ||= k("td", null, null, -1)
						])])
					])]),
					t[43] ||= k("div", { class: "dsp-sheet-foot" }, [
						k("span", null, "Loaded by"),
						k("span", null, "Rider"),
						k("span", null, "Cash received by")
					], -1)
				])
			], 64))], 64)) : D("", !0)
		]));
	}
}, Ui = { style: { "margin-top": "16px" } }, Wi = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Gi = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, Ki = { class: "dsp-head" }, qi = { class: "dsp-grid" }, Ji = { class: "dsp-field" }, Yi = { class: "dsp-field" }, Xi = { class: "dsp-field" }, Zi = ["value"], Qi = { class: "dsp-field" }, $i = { class: "dsp-head" }, ea = { class: "dsp-grid" }, ta = { class: "dsp-field" }, na = { class: "dsp-field" }, ra = { class: "dsp-field" }, ia = {
	key: 4,
	class: "dsp-card",
	style: { "margin-bottom": "16px" }
}, aa = { class: "dsp-head" }, oa = {
	key: 0,
	class: "dsp-neg"
}, sa = { key: 1 }, ca = {
	key: 2,
	class: "dsp-muted"
}, la = { class: "dsp-grid" }, ua = { class: "dsp-field" }, da = { class: "dsp-field" }, fa = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, pa = ["disabled"], ma = {
	key: 4,
	class: "dsp-table-wrap",
	style: { "margin-top": "16px" }
}, ha = { class: "dsp-table" }, ga = { class: "dsp-num" }, _a = { class: "dsp-num" }, va = { class: "dsp-two" }, ya = { class: "dsp-card" }, ba = { class: "dsp-head" }, xa = {
	key: 0,
	class: "dsp-muted"
}, Sa = {
	key: 1,
	class: "dsp-table-wrap"
}, Ca = { class: "dsp-table" }, wa = { class: "dsp-num" }, Ta = ["onClick"], Ea = ["onClick"], Da = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, Oa = { class: "dsp-head" }, ka = {
	key: 0,
	class: "dsp-muted"
}, Aa = {
	key: 1,
	class: "dsp-table-wrap"
}, ja = { class: "dsp-table" }, Ma = ["onClick"], Na = {
	__name: "People",
	setup(e) {
		let t = L(""), n = L(""), r = I({
			open: !1,
			id: null,
			name: "",
			phone: "",
			user_id: null,
			is_active: !0
		}), i = I({
			open: !1,
			id: null,
			name: "",
			plate: "",
			is_active: !0
		}), a = I({
			open: !1,
			id: null,
			entries: [],
			amount: "",
			note: "",
			busy: !1
		}), o = T(() => K.riders.find((e) => e.id === a.id) || null), c = {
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
			let o = await J(`riders/${e.id}/entries`);
			o.ok ? a.entries = o.data.entries : t.value = o.error;
		}
		async function d() {
			t.value = "", a.busy = !0;
			let e = await Y(`riders/${a.id}/payment`, {
				amount: a.amount,
				note: a.note || null
			});
			a.busy = !1, e.ok ? (K.riders = e.data.riders, a.entries = e.data.entries, a.amount = String(Math.abs(Number(o.value?.balance || 0)) || ""), a.note = "", n.value = "Saved.") : t.value = e.error;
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
			let e = await Y(r.id ? `riders/${r.id}` : "riders", {
				name: r.name,
				phone: r.phone || null,
				user_id: r.user_id || null,
				is_active: r.is_active
			});
			e.ok ? (K.riders = e.data.riders, r.open = !1, n.value = "Rider saved.") : t.value = e.error;
		}
		async function g() {
			t.value = "";
			let e = await Y(i.id ? `vehicles/${i.id}` : "vehicles", {
				name: i.name,
				plate: i.plate || null,
				is_active: i.is_active
			});
			e.ok ? (K.vehicles = e.data.vehicles, i.open = !1, n.value = "Vehicle saved.") : t.value = e.error;
		}
		let _ = (e) => K.users.find((t) => t.id === e)?.name || "";
		return (e, v) => (F(), O("div", Ui, [
			t.value ? (F(), O("p", Wi, z(t.value), 1)) : D("", !0),
			n.value ? (F(), O("p", Gi, z(n.value), 1)) : D("", !0),
			r.open ? (F(), O("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: G(h, ["prevent"])
			}, [
				k("div", Ki, [k("h2", null, z(r.id ? "Edit rider" : "New rider"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				k("div", qi, [
					k("label", Ji, [v[14] ||= k("span", null, "Name", -1), W(k("input", {
						"onUpdate:modelValue": v[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[U, r.name]])]),
					k("label", Yi, [v[15] ||= k("span", null, "Phone (optional)", -1), W(k("input", {
						"onUpdate:modelValue": v[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[U, r.phone]])]),
					k("label", Xi, [v[17] ||= k("span", null, "Signs in as (optional)", -1), W(k("select", {
						"onUpdate:modelValue": v[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [v[16] ||= k("option", { value: null }, "No login: the office marks the stops", -1), (F(!0), O(s, null, R(B(K).users, (e) => (F(), O("option", {
						key: e.id,
						value: e.id
					}, z(e.name), 9, Zi))), 128))], 512), [[H, r.user_id]])]),
					k("label", Qi, [v[19] ||= k("span", null, "Status", -1), W(k("select", {
						"onUpdate:modelValue": v[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...v[18] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[H, r.is_active]])])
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
			i.open ? (F(), O("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: G(g, ["prevent"])
			}, [
				k("div", $i, [k("h2", null, z(i.id ? "Edit vehicle" : "New vehicle"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				k("div", ea, [
					k("label", ta, [v[22] ||= k("span", null, "Name", -1), W(k("input", {
						"onUpdate:modelValue": v[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[U, i.name]])]),
					k("label", na, [v[23] ||= k("span", null, "Number plate (optional)", -1), W(k("input", {
						"onUpdate:modelValue": v[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[U, i.plate]])]),
					k("label", ra, [v[25] ||= k("span", null, "Status", -1), W(k("select", {
						"onUpdate:modelValue": v[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...v[24] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[H, i.is_active]])])
				]),
				v[26] ||= k("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : D("", !0),
			a.open && o.value ? (F(), O("div", ia, [
				k("div", aa, [k("h2", null, "Balance of " + z(o.value.name), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[9] ||= (e) => a.open = !1
				}, "Close")]),
				f(o.value) ? (F(), O("p", oa, z(o.value.name) + " owes " + z(B(Z)(o.value.balance)) + ".", 1)) : p(o.value) ? (F(), O("p", sa, z(o.value.name) + " is owed " + z(B(Z)(Math.abs(Number(o.value.balance)))) + ".", 1)) : (F(), O("p", ca, "Nothing is owed either way.")),
				f(o.value) || p(o.value) ? (F(), O("form", {
					key: 3,
					style: { "margin-top": "12px" },
					onSubmit: G(d, ["prevent"])
				}, [
					k("div", la, [k("label", ua, [k("span", null, z(f(o.value) ? "Cash the rider pays back now" : "Cash paid to the rider now"), 1), W(k("input", {
						"onUpdate:modelValue": v[10] ||= (e) => a.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[U, a.amount]])]), k("label", da, [v[27] ||= k("span", null, "Note (optional)", -1), W(k("input", {
						"onUpdate:modelValue": v[11] ||= (e) => a.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500"
					}, null, 512), [[U, a.note]])])]),
					B(K).accounts ? (F(), O("p", fa, "Posted to Accounts: Cash in hand and Employee advances.")) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: a.busy
					}, z(f(o.value) ? "Record cash received" : "Record cash paid"), 9, pa)
				], 32)) : D("", !0),
				a.entries.length ? (F(), O("div", ma, [k("table", ha, [v[28] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", null, "What"),
					k("th", null, "Run"),
					k("th", null, "Note"),
					k("th", { class: "dsp-num" }, "Rider owes"),
					k("th", { class: "dsp-num" }, "Rider is owed")
				])], -1), k("tbody", null, [(F(!0), O(s, null, R(a.entries, (e) => (F(), O("tr", { key: e.id }, [
					k("td", null, z(e.date), 1),
					k("td", null, z(c[e.kind] || e.kind), 1),
					k("td", null, z(e.run || ""), 1),
					k("td", null, z(e.note || ""), 1),
					k("td", ga, z(Number(e.amount) > 0 ? B(Z)(e.amount) : ""), 1),
					k("td", _a, z(Number(e.amount) < 0 ? B(Z)(Math.abs(Number(e.amount))) : ""), 1)
				]))), 128))])])])) : D("", !0)
			])) : D("", !0),
			k("div", va, [k("div", ya, [k("div", ba, [v[29] ||= k("h2", null, "Riders", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[12] ||= (e) => l()
			}, "Add rider")]), B(K).riders.length ? (F(), O("div", Sa, [k("table", Ca, [v[30] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Phone"),
				k("th", null, "Signs in as"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Balance"),
				k("th")
			])], -1), k("tbody", null, [(F(!0), O(s, null, R(B(K).riders, (e) => (F(), O("tr", { key: e.id }, [
				k("td", null, z(e.name), 1),
				k("td", null, z(e.phone || ""), 1),
				k("td", null, z(e.user_id ? _(e.user_id) : ""), 1),
				k("td", null, [k("span", { class: N(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, z(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", wa, [k("button", {
					type: "button",
					class: N(["dsp-link", { "dsp-neg": f(e) }]),
					onClick: (t) => u(e)
				}, z(f(e) ? `Owes ${B(Z)(e.balance)}` : p(e) ? `Owed ${B(Z)(Math.abs(Number(e.balance)))}` : "Nothing owed"), 11, Ta)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => l(e)
				}, "Edit", 8, Ea)])
			]))), 128))])])])) : (F(), O("p", xa, "No riders yet."))]), k("div", Da, [k("div", Oa, [v[31] ||= k("h2", null, "Vehicles", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[13] ||= (e) => m()
			}, "Add vehicle")]), B(K).vehicles.length ? (F(), O("div", Aa, [k("table", ja, [v[32] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Number plate"),
				k("th", null, "Status"),
				k("th")
			])], -1), k("tbody", null, [(F(!0), O(s, null, R(B(K).vehicles, (e) => (F(), O("tr", { key: e.id }, [
				k("td", null, z(e.name), 1),
				k("td", null, z(e.plate || ""), 1),
				k("td", null, [k("span", { class: N(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, z(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => m(e)
				}, "Edit", 8, Ma)])
			]))), 128))])])])) : (F(), O("p", ka, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, Pa = { class: "dsp" }, Fa = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Ia = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, La = ["aria-current", "onClick"], Ra = {
	key: 2,
	class: "dsp-muted"
}, za = {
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
		K.dataUrl = i.dataUrl, K.actionUrl = i.actionUrl, K.currency = i.currency, K.organization = i.organization;
		let a = T(() => [{
			name: "runs",
			label: K.can.manage ? "Runs" : "My runs"
		}, ...K.can.manage ? [{
			name: "riders",
			label: "Riders and vehicles"
		}] : []]), o = L("runs"), c = L(null), l = L("");
		function u() {
			let e = window.location.hash.replace(/^#\/?/, ""), t = e.match(/^run\/(\d+)$/);
			if (t) {
				o.value = "runs", c.value = Number(t[1]);
				return;
			}
			c.value = null;
			let n = e === "new" ? K.can.manage : a.value.some((t) => t.name === e);
			o.value = n ? e : "runs";
		}
		function d(e) {
			window.history.replaceState(null, "", `#${e}`), u();
		}
		return P(async () => {
			let e = await X();
			e.ok || (l.value = e.error), u(), window.addEventListener("hashchange", u);
		}), rt(() => window.removeEventListener("hashchange", u)), (i, u) => (F(), O(s, null, [M(B(r), { title: e.title }, null, 8, ["title"]), M(B(t), null, {
			default: mn(() => [k("div", Pa, [
				M(B(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (F(), O("p", Fa, z(l.value), 1)) : D("", !0),
				B(K).ready ? (F(), O(s, { key: 1 }, [a.value.length > 1 ? (F(), O("nav", Ia, [(F(!0), O(s, null, R(a.value, (e) => (F(), O("button", {
					key: e.name,
					type: "button",
					class: N(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, z(e.label), 11, La))), 128))])) : D("", !0), c.value ? (F(), E(Hi, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (F(), E(ir, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (F(), E(Na, { key: 3 })) : (F(), E(In, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? D("", !0) : (F(), O("p", Ra, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function Ba(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", za);
}
export { Ba as default };
