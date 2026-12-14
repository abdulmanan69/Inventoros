var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: ee, callWithErrorHandling: x, camelize: te, capitalize: ne, cloneVNode: re, compatUtils: ie, compile: ae, computed: S, createApp: C, createBlock: w, createCommentVNode: T, createElementBlock: E, createElementVNode: D, createHydrationRenderer: oe, createPropsRestProxy: se, createRenderer: ce, createSSRApp: le, createSlots: ue, createStaticVNode: de, createTextVNode: O, createVNode: k, customRef: fe, defineAsyncComponent: pe, defineComponent: me, defineCustomElement: he, defineEmits: ge, defineExpose: _e, defineModel: ve, defineOptions: ye, defineProps: be, defineSSRCustomElement: xe, defineSlots: Se, devtools: Ce, effect: we, effectScope: Te, getCurrentInstance: Ee, getCurrentScope: De, getCurrentWatcher: Oe, getTransitionRawChildren: ke, guardReactiveProps: Ae, h: je, handleError: Me, hasInjectionContext: Ne, hydrate: Pe, hydrateOnIdle: Fe, hydrateOnInteraction: Ie, hydrateOnMediaQuery: Le, hydrateOnVisible: Re, initCustomFormatter: ze, initDirectivesForSSR: Be, inject: Ve, isMemoSame: He, isProxy: Ue, isReactive: We, isReadonly: Ge, isRef: Ke, isRuntimeOnly: qe, isShallow: Je, isVNode: Ye, markRaw: Xe, mergeDefaults: Ze, mergeModels: Qe, mergeProps: $e, nextTick: et, nodeOps: tt, normalizeClass: A, normalizeProps: nt, normalizeStyle: rt, onActivated: it, onBeforeMount: at, onBeforeUnmount: j, onBeforeUpdate: ot, onDeactivated: st, onErrorCaptured: ct, onMounted: M, onRenderTracked: lt, onRenderTriggered: ut, onScopeDispose: dt, onServerPrefetch: ft, onUnmounted: pt, onUpdated: mt, onWatcherCleanup: ht, openBlock: N, patchProp: gt, popScopeId: _t, provide: vt, proxyRefs: yt, pushScopeId: bt, queuePostFlushCb: xt, reactive: P, readonly: St, ref: F, registerRuntimeCompiler: Ct, render: wt, renderList: I, renderSlot: Tt, resolveComponent: Et, resolveDirective: Dt, resolveDynamicComponent: Ot, resolveFilter: kt, resolveTransitionHooks: At, setBlockTracking: jt, setDevtoolsHook: Mt, setTransitionHooks: Nt, shallowReactive: Pt, shallowReadonly: Ft, shallowRef: It, ssrContextKey: Lt, ssrUtils: Rt, stop: zt, toDisplayString: L, toHandlerKey: Bt, toHandlers: Vt, toRaw: Ht, toRef: Ut, toRefs: Wt, toValue: Gt, transformVNodeArgs: Kt, triggerRef: qt, unref: R, useAttrs: Jt, useCssModule: Yt, useCssVars: Xt, useHost: Zt, useId: Qt, useModel: $t, useSSRContext: en, useShadowRoot: tn, useSlots: nn, useTemplateRef: rn, useTransitionState: an, vModelCheckbox: on, vModelDynamic: sn, vModelRadio: cn, vModelSelect: z, vModelText: B, vShow: ln, version: un, warn: dn, watch: fn, watchEffect: pn, watchPostEffect: mn, watchSyncEffect: hn, withAsyncContext: gn, withCtx: _n, withDefaults: vn, withDirectives: V, withKeys: yn, withMemo: bn, withModifiers: H, withScopeId: xn } = window.Inventoros.Vue, U = P({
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
	today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
	ready: !1
}), Sn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function W(e, t, n) {
	try {
		let r = Sn(), i = await fetch(t, {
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
function G(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return W("GET", `${U.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function K(e, t = {}) {
	return W("POST", `${U.actionUrl}/${e}`, t);
}
async function Cn() {
	let e = await G("boot");
	return e.ok && (U.riders = e.data.riders, U.vehicles = e.data.vehicles, U.users = e.data.users || [], U.can = e.data.can, U.today = e.data.today, U.ready = !0), e;
}
function q(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: U.currency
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
		let n = t, r = F("active"), i = F([]), a = F(""), o = F(!0);
		async function c() {
			o.value = !0, a.value = "";
			let e = await G("runs", { status: r.value });
			o.value = !1, e.ok ? i.value = e.data.runs : a.value = e.error;
		}
		let l = () => U.riders.filter((e) => e.is_active).length;
		return fn(r, c), M(c), (e, t) => (N(), E("div", null, [
			D("div", En, [D("label", Dn, [t[4] ||= D("span", null, "Show", -1), V(D("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				D("option", { value: "active" }, "Loading and out for delivery", -1),
				D("option", { value: "settled" }, "Settled", -1),
				D("option", { value: "all" }, "All runs", -1)
			]], 512), [[z, r.value]])]), R(U).can.manage && l() ? (N(), E("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : T("", !0)]),
			a.value ? (N(), E("p", On, L(a.value), 1)) : T("", !0),
			R(U).can.manage && !l() ? (N(), E("div", kn, [
				t[5] ||= D("h2", null, "Add a rider first", -1),
				t[6] ||= D("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (N(), E("div", An, [o.value ? (N(), E("p", jn, "Loading...")) : i.value.length ? (N(), E("div", Nn, [D("table", Pn, [t[7] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Run"),
				D("th", null, "Date"),
				D("th", null, "Rider"),
				D("th", null, "Vehicle"),
				D("th", null, "Status"),
				D("th", { class: "dsp-num" }, "Stops"),
				D("th", { class: "dsp-num" }, "Left"),
				D("th", { class: "dsp-num" }, "Cash collected")
			])], -1), D("tbody", null, [(N(!0), E(s, null, I(i.value, (e) => (N(), E("tr", { key: e.id }, [
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, L(e.number), 9, Fn)]),
				D("td", null, L(e.date), 1),
				D("td", null, L(e.rider), 1),
				D("td", null, L(e.vehicle || ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", R(Y)[e.status]]) }, L(R(J)[e.status]), 3)]),
				D("td", In, L(e.stops), 1),
				D("td", Ln, L(e.pending), 1),
				D("td", Rn, L(R(q)(e.collected)), 1)
			]))), 128))])])])) : (N(), E("p", Mn, L(R(U).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
		]));
	}
}, Z = { class: "dsp-head" }, Bn = {
	key: 0,
	class: "dsp-grid"
}, Vn = { class: "dsp-field" }, Hn = { class: "dsp-field" }, Un = ["value"], Wn = { class: "dsp-field" }, Gn = ["value"], Kn = { class: "dsp-field" }, qn = {
	key: 1,
	class: "dsp-muted"
}, Jn = {
	key: 2,
	class: "dsp-muted"
}, Yn = {
	class: "dsp-field",
	style: {
		"max-width": "360px",
		"margin-bottom": "12px"
	}
}, Xn = { class: "dsp-table-wrap" }, Zn = { class: "dsp-table" }, Qn = ["checked"], $n = ["value", "aria-label"], er = {
	key: 0,
	class: "dsp-muted dsp-small"
}, tr = { class: "dsp-num" }, nr = { class: "dsp-num" }, rr = {
	key: 4,
	class: "dsp-message dsp-message-bad"
}, ir = {
	class: "dsp-row",
	style: {
		"margin-top": "16px",
		"justify-content": "space-between"
	}
}, ar = ["disabled"], Q = {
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
		let n = e, r = t, i = S(() => U.riders.filter((e) => e.is_active)), a = S(() => U.vehicles.filter((e) => e.is_active)), o = P({
			date: U.today,
			rider_id: i.value[0]?.id ?? null,
			vehicle_id: null,
			notes: ""
		}), c = F([]), l = F([]), u = F(""), d = F(""), f = F(!0), p = F(!1), m = S(() => {
			let e = u.value.trim().toLowerCase();
			return e ? c.value.filter((t) => `${t.number} ${t.customer || ""} ${t.address || ""}`.toLowerCase().includes(e)) : c.value;
		}), h = S(() => c.value.filter((e) => l.value.includes(e.id))), g = S(() => h.value.reduce((e, t) => e + Number(t.due || 0), 0)), _ = S(() => m.value.length > 0 && m.value.every((e) => l.value.includes(e.id)));
		function v() {
			let e = m.value.map((e) => e.id);
			l.value = _.value ? l.value.filter((t) => !e.includes(t)) : [.../* @__PURE__ */ new Set([...l.value, ...e])];
		}
		async function y() {
			let e = await G("orders");
			f.value = !1, e.ok ? c.value = e.data.orders : d.value = e.error;
		}
		async function b() {
			d.value = "", p.value = !0;
			let e = n.runId ? await K(`runs/${n.runId}/orders`, { order_ids: l.value }) : await K("runs", {
				date: o.date,
				rider_id: o.rider_id,
				vehicle_id: o.vehicle_id || null,
				notes: o.notes || null,
				order_ids: l.value
			});
			p.value = !1, e.ok ? r("saved", e.data.run.id) : d.value = e.error;
		}
		return M(y), (t, n) => (N(), E("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: H(b, ["prevent"])
		}, [
			D("div", Z, [D("h2", null, L(e.runId ? "Add orders to the run" : "New run"), 1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? T("", !0) : (N(), E("div", Bn, [
				D("label", Vn, [n[7] ||= D("span", null, "Date", -1), V(D("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[B, o.date]])]),
				D("label", Hn, [n[8] ||= D("span", null, "Rider", -1), V(D("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(N(!0), E(s, null, I(i.value, (e) => (N(), E("option", {
					key: e.id,
					value: e.id
				}, L(e.name), 9, Un))), 128))], 512), [[z, o.rider_id]])]),
				D("label", Wn, [n[10] ||= D("span", null, "Vehicle (optional)", -1), V(D("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= D("option", { value: null }, "None", -1), (N(!0), E(s, null, I(a.value, (e) => (N(), E("option", {
					key: e.id,
					value: e.id
				}, L(e.name) + L(e.plate ? ` (${e.plate})` : ""), 9, Gn))), 128))], 512), [[z, o.vehicle_id]])]),
				D("label", Kn, [n[11] ||= D("span", null, "Note (optional)", -1), V(D("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[B, o.notes]])])
			])),
			n[19] ||= D("h3", null, "Orders to send", -1),
			f.value ? (N(), E("p", qn, "Loading...")) : c.value.length ? (N(), E(s, { key: 3 }, [D("label", Yn, [n[12] ||= D("span", null, "Find an order", -1), V(D("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[B, u.value]])]), D("div", Xn, [D("table", Zn, [D("thead", null, [D("tr", null, [
				D("th", null, [D("input", {
					type: "checkbox",
					class: "dsp-check",
					checked: _.value,
					"aria-label": "Select all shown orders",
					onChange: v
				}, null, 40, Qn)]),
				n[13] ||= D("th", null, "Order", -1),
				n[14] ||= D("th", null, "Customer", -1),
				n[15] ||= D("th", null, "Address", -1),
				n[16] ||= D("th", null, "Status", -1),
				n[17] ||= D("th", { class: "dsp-num" }, "Items", -1),
				n[18] ||= D("th", { class: "dsp-num" }, "To collect", -1)
			])]), D("tbody", null, [(N(!0), E(s, null, I(m.value, (e) => (N(), E("tr", { key: e.id }, [
				D("td", null, [V(D("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, $n), [[on, l.value]])]),
				D("td", null, L(e.number), 1),
				D("td", null, [O(L(e.customer), 1), e.phone ? (N(), E("div", er, L(e.phone), 1)) : T("", !0)]),
				D("td", null, L(e.address || ""), 1),
				D("td", null, L(e.status), 1),
				D("td", tr, L(e.items_count), 1),
				D("td", nr, L(R(q)(e.due)), 1)
			]))), 128))])])])], 64)) : (N(), E("p", Jn, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (N(), E("p", rr, L(d.value), 1)) : T("", !0),
			D("div", ir, [D("span", null, L(l.value.length) + " selected, " + L(R(q)(g.value)) + " to collect", 1), D("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, L(e.runId ? "Add to run" : "Create run"), 9, ar)])
		], 32));
	}
}, or = { style: { "margin-top": "16px" } }, sr = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, cr = {
	key: 1,
	class: "dsp-message dsp-message-ok dsp-noprint"
}, lr = {
	key: 2,
	class: "dsp-muted"
}, ur = {
	class: "dsp-head dsp-noprint",
	style: { "margin-top": "12px" }
}, dr = { style: {
	margin: "0",
	"font-size": "18px"
} }, fr = { class: "dsp-row" }, pr = ["disabled"], mr = ["disabled"], hr = ["disabled", "title"], gr = { class: "dsp-tiles dsp-noprint" }, _r = { class: "dsp-tile" }, vr = { class: "dsp-tile" }, yr = { class: "dsp-tile" }, br = { class: "dsp-tile" }, xr = {
	key: 0,
	class: "dsp-tile"
}, Sr = {
	key: 0,
	class: "dsp-neg"
}, Cr = { key: 1 }, wr = {
	key: 0,
	class: "dsp-muted dsp-noprint",
	style: { "margin-top": "12px" }
}, Tr = {
	key: 1,
	class: "dsp-muted",
	style: { "margin-top": "12px" }
}, Er = { class: "dsp-head" }, Dr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Or = { class: "dsp-field" }, kr = { class: "dsp-field" }, Ar = ["required"], jr = {
	key: 0,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Mr = ["disabled"], Nr = {
	class: "dsp-stops dsp-noprint",
	style: { "margin-top": "16px" }
}, Pr = {
	key: 0,
	class: "dsp-muted"
}, Fr = { class: "dsp-stop-top" }, Ir = ["href"], Lr = {
	key: 0,
	class: "dsp-muted"
}, Rr = { class: "dsp-muted dsp-small" }, zr = {
	key: 1,
	class: "dsp-due"
}, Br = {
	key: 2,
	class: "dsp-due"
}, Vr = {
	key: 3,
	class: "dsp-muted"
}, Hr = { class: "dsp-grid" }, Ur = {
	key: 0,
	class: "dsp-field"
}, Wr = { class: "dsp-field" }, Gr = ["required"], Kr = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, qr = { class: "dsp-stop-actions" }, Jr = ["disabled"], Yr = {
	key: 5,
	class: "dsp-stop-actions"
}, Xr = ["onClick"], Zr = ["onClick"], Qr = ["onClick"], $r = {
	key: 6,
	class: "dsp-stop-actions"
}, ei = ["disabled", "onClick"], ti = {
	key: 7,
	class: "dsp-stop-actions"
}, ni = ["disabled", "onClick"], ri = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, ii = { key: 0 }, ai = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, oi = { class: "dsp-table" }, si = {
	key: 0,
	class: "dsp-small"
}, ci = { class: "dsp-num" }, li = { colspan: "5" }, ui = { class: "dsp-num" }, di = {
	__name: "RunDetail",
	props: { id: {
		type: Number,
		required: !0
	} },
	emits: ["back"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = F(null), a = F([]), o = F(""), c = F(""), l = F(!1), u = F(!1), d = P({
			id: null,
			status: "delivered",
			collected: "",
			note: ""
		}), f = P({
			open: !1,
			cash_handed: "",
			note: ""
		}), p = S(() => U.can.manage), m = S(() => i.value?.status === "out" && (U.can.manage || U.can.deliver)), h = S(() => Number(f.cash_handed || 0) - Number(i.value?.collected || 0));
		function g(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function _() {
			let e = await G(`runs/${n.id}`);
			e.ok ? g(e.data) : o.value = e.error;
		}
		async function v(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await K(e, t);
			return u.value = !1, r.ok ? (g(r.data), c.value = n, !0) : (o.value = r.error, !1);
		}
		async function y() {
			await X(`Send ${i.value.number} out? Its ${i.value.stops} order(s) will be marked shipped.`, { danger: !1 }) && await v(`runs/${n.id}/dispatch`, {}, "The run is out for delivery.");
		}
		async function b() {
			await X(`Cancel ${i.value.number}? Its orders go back to the waiting list.`) && await v(`runs/${n.id}/cancel`, {}, "Run cancelled.");
		}
		async function ee(e) {
			await X(`Take order ${e.order?.number} off this run?`) && await v(`stops/${e.id}/remove`, {}, "Order taken off the run.");
		}
		function x(e, t) {
			o.value = "", c.value = "", Object.assign(d, {
				id: e.id,
				status: t,
				collected: t === "delivered" ? String(Number(e.order?.due || 0)) : "",
				note: ""
			});
		}
		async function te() {
			await v(`stops/${d.id}/result`, {
				status: d.status,
				collected: d.status === "delivered" ? d.collected === "" ? 0 : d.collected : null,
				note: d.note || null
			}, d.status === "delivered" ? "Marked delivered." : "Marked. The order can go on another run.") && (d.id = null);
		}
		async function ne(e) {
			await v(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function re() {
			o.value = "", c.value = "", Object.assign(f, {
				open: !0,
				cash_handed: String(Number(i.value.collected || 0)),
				note: ""
			});
		}
		async function ie() {
			await v(`runs/${n.id}/settle`, {
				cash_handed: f.cash_handed,
				note: f.note || null
			}, "Run settled.") && (f.open = !1);
		}
		function ae() {
			l.value = !1, c.value = "Orders added.", _();
		}
		let C = () => window.print();
		return M(_), (e, t) => (N(), E("div", or, [
			D("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (N(), E("p", sr, L(o.value), 1)) : T("", !0),
			c.value ? (N(), E("p", cr, L(c.value), 1)) : T("", !0),
			!i.value && !o.value ? (N(), E("p", lr, "Loading...")) : T("", !0),
			i.value ? (N(), E(s, { key: 3 }, [l.value ? (N(), w(Q, {
				key: 0,
				"run-id": i.value.id,
				onSaved: ae,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (N(), E(s, { key: 1 }, [
				D("div", ur, [D("h2", dr, [O(L(i.value.number) + " ", 1), D("span", { class: A(["dsp-badge", R(Y)[i.value.status]]) }, L(R(J)[i.value.status]), 3)]), D("div", fr, [
					D("button", {
						type: "button",
						class: "dsp-btn",
						onClick: C
					}, "Print load sheet"),
					p.value && i.value.status === "open" ? (N(), E(s, { key: 0 }, [
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[2] ||= (e) => l.value = !0
						}, "Add orders"),
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-danger",
							disabled: u.value,
							onClick: b
						}, "Cancel run", 8, pr),
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value || !i.value.stops,
							onClick: y
						}, "Send out", 8, mr)
					], 64)) : T("", !0),
					p.value && i.value.status === "out" && !f.open ? (N(), E("button", {
						key: 1,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: re
					}, " Settle cash ", 8, hr)) : T("", !0)
				])]),
				D("div", gr, [
					D("div", _r, [
						t[9] ||= D("span", null, "Rider", -1),
						D("strong", null, L(i.value.rider), 1),
						D("small", null, L(i.value.vehicle || "No vehicle") + " · " + L(i.value.date), 1)
					]),
					D("div", vr, [
						t[10] ||= D("span", null, "Stops", -1),
						D("strong", null, L(i.value.stops), 1),
						D("small", null, L(i.value.delivered) + " delivered, " + L(i.value.failed + i.value.returned) + " not, " + L(i.value.pending) + " left", 1)
					]),
					D("div", yr, [t[11] ||= D("span", null, "Still to collect", -1), D("strong", null, L(R(q)(i.value.to_collect)), 1)]),
					D("div", br, [t[12] ||= D("span", null, "Cash collected", -1), D("strong", null, L(R(q)(i.value.collected)), 1)]),
					i.value.status === "settled" ? (N(), E("div", xr, [
						t[13] ||= D("span", null, "Cash handed in", -1),
						D("strong", null, L(R(q)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (N(), E("small", Cr, "Matches")) : (N(), E("small", Sr, L(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + L(R(q)(Math.abs(Number(i.value.difference)))), 1))
					])) : T("", !0)
				]),
				i.value.status === "out" && p.value && i.value.pending > 0 ? (N(), E("p", wr, " Mark all " + L(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : T("", !0),
				i.value.settle_note ? (N(), E("p", Tr, "Settlement note: " + L(i.value.settle_note), 1)) : T("", !0),
				f.open ? (N(), E("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: H(ie, ["prevent"])
				}, [
					D("div", Er, [D("h2", null, "Settle cash for " + L(i.value.number), 1), D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => f.open = !1
					}, "Cancel")]),
					D("p", null, [
						O("The stops say " + L(i.value.rider) + " collected ", 1),
						D("strong", null, L(R(q)(i.value.collected)), 1),
						t[14] ||= O(".", -1)
					]),
					D("div", Dr, [D("label", Or, [t[15] ||= D("span", null, "Cash handed in", -1), V(D("input", {
						"onUpdate:modelValue": t[4] ||= (e) => f.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[B, f.cash_handed]])]), D("label", kr, [D("span", null, "Note" + L(Math.abs(h.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), V(D("input", {
						"onUpdate:modelValue": t[5] ||= (e) => f.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(h.value) >= .005
					}, null, 8, Ar), [[B, f.note]])])]),
					Math.abs(h.value) >= .005 ? (N(), E("p", jr, L(h.value < 0 ? "Short by" : "Over by") + " " + L(R(q)(Math.abs(h.value))) + ". The difference is kept on this run; it is not posted to the books. ", 1)) : T("", !0),
					D("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, Mr)
				], 32)) : T("", !0),
				D("div", Nr, [a.value.length ? T("", !0) : (N(), E("p", Pr, "This run has no orders.")), (N(!0), E(s, null, I(a.value, (e, n) => (N(), E("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					D("div", Fr, [D("strong", null, L(n + 1) + ". " + L(e.order?.customer || "Order"), 1), D("span", { class: A(["dsp-badge", R(Tn)[e.status]]) }, L(R(wn)[e.status]), 3)]),
					D("p", null, [O(L(e.order?.number), 1), e.order?.phone ? (N(), E(s, { key: 0 }, [t[16] ||= O(" · ", -1), D("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, L(e.order.phone), 9, Ir)], 64)) : T("", !0)]),
					e.order?.address ? (N(), E("p", Lr, L(e.order.address), 1)) : T("", !0),
					D("p", Rr, [(N(!0), E(s, null, I(e.order?.items || [], (e, t) => (N(), E(s, { key: t }, [O(L(t ? ", " : "") + L(e.quantity) + " x " + L(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (N(), E("p", zr, "To collect: " + L(R(q)(e.order?.due)), 1)) : e.status === "delivered" ? (N(), E("p", Br, "Collected: " + L(R(q)(e.collected)), 1)) : T("", !0),
					e.note ? (N(), E("p", Vr, "Note: " + L(e.note), 1)) : T("", !0),
					d.id === e.id ? (N(), E("form", {
						key: 4,
						style: { "margin-top": "12px" },
						onSubmit: H(te, ["prevent"])
					}, [
						D("div", Hr, [d.status === "delivered" ? (N(), E("label", Ur, [t[17] ||= D("span", null, "Cash collected", -1), V(D("input", {
							"onUpdate:modelValue": t[6] ||= (e) => d.collected = e,
							type: "number",
							min: "0",
							step: "0.01",
							inputmode: "decimal",
							class: "dsp-input dsp-num"
						}, null, 512), [[B, d.collected]])])) : T("", !0), D("label", Wr, [D("span", null, L(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), V(D("input", {
							"onUpdate:modelValue": t[7] ||= (e) => d.note = e,
							type: "text",
							class: "dsp-input",
							maxlength: "500",
							required: d.status !== "delivered"
						}, null, 8, Gr), [[B, d.note]])])]),
						d.status === "returned" ? (N(), E("p", Kr, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : T("", !0),
						D("div", qr, [D("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, L(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, Jr), D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[8] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && m.value ? (N(), E("div", Yr, [
						D("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => x(e, "delivered")
						}, "Delivered", 8, Xr),
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => x(e, "failed")
						}, "Not delivered", 8, Zr),
						D("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => x(e, "returned")
						}, "Returned", 8, Qr)
					])) : p.value && i.value.status === "open" ? (N(), E("div", $r, [D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ee(e)
					}, "Take off the run", 8, ei)])) : p.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (N(), E("div", ti, [D("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ne(e)
					}, "Marked by mistake: put back", 8, ni)])) : T("", !0)
				]))), 128))]),
				D("div", ri, [
					D("h2", null, "Load sheet " + L(i.value.number), 1),
					D("p", null, [O(L(R(U).organization) + " · " + L(i.value.date) + " · Rider: " + L(i.value.rider), 1), i.value.vehicle ? (N(), E(s, { key: 0 }, [O(" · Vehicle: " + L(i.value.vehicle), 1)], 64)) : T("", !0)]),
					i.value.notes ? (N(), E("p", ii, "Note: " + L(i.value.notes), 1)) : T("", !0),
					D("div", ai, [D("table", oi, [
						t[20] ||= D("thead", null, [D("tr", null, [
							D("th", null, "#"),
							D("th", null, "Order"),
							D("th", null, "Customer"),
							D("th", null, "Address"),
							D("th", null, "Items"),
							D("th", { class: "dsp-num" }, "To collect"),
							D("th", null, "Received by (sign)")
						])], -1),
						D("tbody", null, [(N(!0), E(s, null, I(a.value, (e, n) => (N(), E("tr", { key: e.id }, [
							D("td", null, L(n + 1), 1),
							D("td", null, L(e.order?.number), 1),
							D("td", null, [O(L(e.order?.customer), 1), e.order?.phone ? (N(), E("div", si, L(e.order.phone), 1)) : T("", !0)]),
							D("td", null, L(e.order?.address || ""), 1),
							D("td", null, [(N(!0), E(s, null, I(e.order?.items || [], (e, t) => (N(), E("div", { key: t }, L(e.quantity) + " x " + L(e.name), 1))), 128))]),
							D("td", ci, L(R(q)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[18] ||= D("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						D("tfoot", null, [D("tr", null, [
							D("td", li, L(a.value.length) + " order(s)", 1),
							D("td", ui, L(R(q)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[19] ||= D("td", null, null, -1)
						])])
					])]),
					t[21] ||= D("div", { class: "dsp-sheet-foot" }, [
						D("span", null, "Loaded by"),
						D("span", null, "Rider"),
						D("span", null, "Cash received by")
					], -1)
				])
			], 64))], 64)) : T("", !0)
		]));
	}
}, fi = { style: { "margin-top": "16px" } }, pi = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, mi = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, hi = { class: "dsp-head" }, gi = { class: "dsp-grid" }, _i = { class: "dsp-field" }, vi = { class: "dsp-field" }, yi = { class: "dsp-field" }, bi = ["value"], xi = { class: "dsp-field" }, Si = { class: "dsp-head" }, Ci = { class: "dsp-grid" }, wi = { class: "dsp-field" }, Ti = { class: "dsp-field" }, Ei = { class: "dsp-field" }, Di = { class: "dsp-two" }, Oi = { class: "dsp-card" }, ki = { class: "dsp-head" }, Ai = {
	key: 0,
	class: "dsp-muted"
}, ji = {
	key: 1,
	class: "dsp-table-wrap"
}, Mi = { class: "dsp-table" }, Ni = ["onClick"], Pi = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, Fi = { class: "dsp-head" }, Ii = {
	key: 0,
	class: "dsp-muted"
}, Li = {
	key: 1,
	class: "dsp-table-wrap"
}, Ri = { class: "dsp-table" }, zi = ["onClick"], Bi = {
	__name: "People",
	setup(e) {
		let t = F(""), n = F(""), r = P({
			open: !1,
			id: null,
			name: "",
			phone: "",
			user_id: null,
			is_active: !0
		}), i = P({
			open: !1,
			id: null,
			name: "",
			plate: "",
			is_active: !0
		});
		function a(e = null) {
			t.value = "", n.value = "", i.open = !1, Object.assign(r, e ? {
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
		function o(e = null) {
			t.value = "", n.value = "", r.open = !1, Object.assign(i, e ? {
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
		async function c() {
			t.value = "";
			let e = await K(r.id ? `riders/${r.id}` : "riders", {
				name: r.name,
				phone: r.phone || null,
				user_id: r.user_id || null,
				is_active: r.is_active
			});
			e.ok ? (U.riders = e.data.riders, r.open = !1, n.value = "Rider saved.") : t.value = e.error;
		}
		async function l() {
			t.value = "";
			let e = await K(i.id ? `vehicles/${i.id}` : "vehicles", {
				name: i.name,
				plate: i.plate || null,
				is_active: i.is_active
			});
			e.ok ? (U.vehicles = e.data.vehicles, i.open = !1, n.value = "Vehicle saved.") : t.value = e.error;
		}
		let u = (e) => U.users.find((t) => t.id === e)?.name || "";
		return (e, d) => (N(), E("div", fi, [
			t.value ? (N(), E("p", pi, L(t.value), 1)) : T("", !0),
			n.value ? (N(), E("p", mi, L(n.value), 1)) : T("", !0),
			r.open ? (N(), E("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: H(c, ["prevent"])
			}, [
				D("div", hi, [D("h2", null, L(r.id ? "Edit rider" : "New rider"), 1), D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: d[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				D("div", gi, [
					D("label", _i, [d[11] ||= D("span", null, "Name", -1), V(D("input", {
						"onUpdate:modelValue": d[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[B, r.name]])]),
					D("label", vi, [d[12] ||= D("span", null, "Phone (optional)", -1), V(D("input", {
						"onUpdate:modelValue": d[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[B, r.phone]])]),
					D("label", yi, [d[14] ||= D("span", null, "Signs in as (optional)", -1), V(D("select", {
						"onUpdate:modelValue": d[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [d[13] ||= D("option", { value: null }, "No login: the office marks the stops", -1), (N(!0), E(s, null, I(R(U).users, (e) => (N(), E("option", {
						key: e.id,
						value: e.id
					}, L(e.name), 9, bi))), 128))], 512), [[z, r.user_id]])]),
					D("label", xi, [d[16] ||= D("span", null, "Status", -1), V(D("select", {
						"onUpdate:modelValue": d[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...d[15] ||= [D("option", { value: !0 }, "Active", -1), D("option", { value: !1 }, "Not active", -1)]], 512), [[z, r.is_active]])])
				]),
				d[17] ||= D("p", {
					class: "dsp-muted dsp-small",
					style: { "margin-top": "8px" }
				}, " To let a rider mark deliveries on their phone, create a user for them with the Rider role, then pick that user here. ", -1),
				d[18] ||= D("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save rider", -1)
			], 32)) : T("", !0),
			i.open ? (N(), E("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: H(l, ["prevent"])
			}, [
				D("div", Si, [D("h2", null, L(i.id ? "Edit vehicle" : "New vehicle"), 1), D("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: d[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				D("div", Ci, [
					D("label", wi, [d[19] ||= D("span", null, "Name", -1), V(D("input", {
						"onUpdate:modelValue": d[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[B, i.name]])]),
					D("label", Ti, [d[20] ||= D("span", null, "Number plate (optional)", -1), V(D("input", {
						"onUpdate:modelValue": d[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[B, i.plate]])]),
					D("label", Ei, [d[22] ||= D("span", null, "Status", -1), V(D("select", {
						"onUpdate:modelValue": d[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...d[21] ||= [D("option", { value: !0 }, "Active", -1), D("option", { value: !1 }, "Not active", -1)]], 512), [[z, i.is_active]])])
				]),
				d[23] ||= D("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : T("", !0),
			D("div", Di, [D("div", Oi, [D("div", ki, [d[24] ||= D("h2", null, "Riders", -1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: d[9] ||= (e) => a()
			}, "Add rider")]), R(U).riders.length ? (N(), E("div", ji, [D("table", Mi, [d[25] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Name"),
				D("th", null, "Phone"),
				D("th", null, "Signs in as"),
				D("th", null, "Status"),
				D("th")
			])], -1), D("tbody", null, [(N(!0), E(s, null, I(R(U).riders, (e) => (N(), E("tr", { key: e.id }, [
				D("td", null, L(e.name), 1),
				D("td", null, L(e.phone || ""), 1),
				D("td", null, L(e.user_id ? u(e.user_id) : ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, L(e.is_active ? "Active" : "Not active"), 3)]),
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => a(e)
				}, "Edit", 8, Ni)])
			]))), 128))])])])) : (N(), E("p", Ai, "No riders yet."))]), D("div", Pi, [D("div", Fi, [d[26] ||= D("h2", null, "Vehicles", -1), D("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: d[10] ||= (e) => o()
			}, "Add vehicle")]), R(U).vehicles.length ? (N(), E("div", Li, [D("table", Ri, [d[27] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Name"),
				D("th", null, "Number plate"),
				D("th", null, "Status"),
				D("th")
			])], -1), D("tbody", null, [(N(!0), E(s, null, I(R(U).vehicles, (e) => (N(), E("tr", { key: e.id }, [
				D("td", null, L(e.name), 1),
				D("td", null, L(e.plate || ""), 1),
				D("td", null, [D("span", { class: A(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, L(e.is_active ? "Active" : "Not active"), 3)]),
				D("td", null, [D("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => o(e)
				}, "Edit", 8, zi)])
			]))), 128))])])])) : (N(), E("p", Ii, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, Vi = { class: "dsp" }, Hi = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Ui = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, Wi = ["aria-current", "onClick"], Gi = {
	key: 2,
	class: "dsp-muted"
}, Ki = {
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
		U.dataUrl = i.dataUrl, U.actionUrl = i.actionUrl, U.currency = i.currency, U.organization = i.organization;
		let a = S(() => [{
			name: "runs",
			label: U.can.manage ? "Runs" : "My runs"
		}, ...U.can.manage ? [{
			name: "riders",
			label: "Riders and vehicles"
		}] : []]), o = F("runs"), c = F(null), l = F("");
		function u() {
			let e = window.location.hash.replace(/^#\/?/, ""), t = e.match(/^run\/(\d+)$/);
			if (t) {
				o.value = "runs", c.value = Number(t[1]);
				return;
			}
			c.value = null;
			let n = e === "new" ? U.can.manage : a.value.some((t) => t.name === e);
			o.value = n ? e : "runs";
		}
		function d(e) {
			window.history.replaceState(null, "", `#${e}`), u();
		}
		return M(async () => {
			let e = await Cn();
			e.ok || (l.value = e.error), u(), window.addEventListener("hashchange", u);
		}), j(() => window.removeEventListener("hashchange", u)), (i, u) => (N(), E(s, null, [k(R(r), { title: e.title }, null, 8, ["title"]), k(R(t), null, {
			default: _n(() => [D("div", Vi, [
				k(R(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (N(), E("p", Hi, L(l.value), 1)) : T("", !0),
				R(U).ready ? (N(), E(s, { key: 1 }, [a.value.length > 1 ? (N(), E("nav", Ui, [(N(!0), E(s, null, I(a.value, (e) => (N(), E("button", {
					key: e.name,
					type: "button",
					class: A(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, L(e.label), 11, Wi))), 128))])) : T("", !0), c.value ? (N(), w(di, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (N(), w(Q, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (N(), w(Bi, { key: 3 })) : (N(), w(zn, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? T("", !0) : (N(), E("p", Gi, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function $(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", Ki);
}
export { $ as default };
