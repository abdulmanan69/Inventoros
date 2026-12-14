var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: S, camelize: ee, capitalize: te, cloneVNode: ne, compatUtils: C, compile: w, computed: T, createApp: re, createBlock: E, createCommentVNode: D, createElementBlock: O, createElementVNode: k, createHydrationRenderer: ie, createPropsRestProxy: ae, createRenderer: oe, createSSRApp: se, createSlots: ce, createStaticVNode: A, createTextVNode: j, createVNode: M, customRef: le, defineAsyncComponent: ue, defineComponent: de, defineCustomElement: fe, defineEmits: pe, defineExpose: me, defineModel: N, defineOptions: P, defineProps: he, defineSSRCustomElement: ge, defineSlots: F, devtools: _e, effect: ve, effectScope: ye, getCurrentInstance: be, getCurrentScope: xe, getCurrentWatcher: Se, getTransitionRawChildren: Ce, guardReactiveProps: we, h: Te, handleError: Ee, hasInjectionContext: De, hydrate: Oe, hydrateOnIdle: ke, hydrateOnInteraction: Ae, hydrateOnMediaQuery: je, hydrateOnVisible: Me, initCustomFormatter: Ne, initDirectivesForSSR: Pe, inject: Fe, isMemoSame: Ie, isProxy: Le, isReactive: Re, isReadonly: ze, isRef: Be, isRuntimeOnly: Ve, isShallow: He, isVNode: Ue, markRaw: We, mergeDefaults: Ge, mergeModels: Ke, mergeProps: qe, nextTick: Je, nodeOps: Ye, normalizeClass: I, normalizeProps: Xe, normalizeStyle: Ze, onActivated: Qe, onBeforeMount: $e, onBeforeUnmount: et, onBeforeUpdate: tt, onDeactivated: nt, onErrorCaptured: rt, onMounted: L, onRenderTracked: it, onRenderTriggered: at, onScopeDispose: ot, onServerPrefetch: st, onUnmounted: ct, onUpdated: lt, onWatcherCleanup: ut, openBlock: R, patchProp: dt, popScopeId: ft, provide: pt, proxyRefs: mt, pushScopeId: ht, queuePostFlushCb: gt, reactive: z, readonly: _t, ref: B, registerRuntimeCompiler: vt, render: yt, renderList: V, renderSlot: bt, resolveComponent: xt, resolveDirective: St, resolveDynamicComponent: Ct, resolveFilter: wt, resolveTransitionHooks: Tt, setBlockTracking: Et, setDevtoolsHook: Dt, setTransitionHooks: Ot, shallowReactive: kt, shallowReadonly: At, shallowRef: jt, ssrContextKey: Mt, ssrUtils: Nt, stop: Pt, toDisplayString: H, toHandlerKey: Ft, toHandlers: It, toRaw: Lt, toRef: Rt, toRefs: zt, toValue: Bt, transformVNodeArgs: Vt, triggerRef: Ht, unref: U, useAttrs: Ut, useCssModule: Wt, useCssVars: Gt, useHost: Kt, useId: qt, useModel: Jt, useSSRContext: Yt, useShadowRoot: Xt, useSlots: Zt, useTemplateRef: Qt, useTransitionState: $t, vModelCheckbox: W, vModelDynamic: en, vModelRadio: tn, vModelSelect: G, vModelText: K, vShow: nn, version: rn, warn: an, watch: on, watchEffect: sn, watchPostEffect: cn, watchSyncEffect: ln, withAsyncContext: un, withCtx: dn, withDefaults: fn, withDirectives: q, withKeys: pn, withMemo: mn, withModifiers: J, withScopeId: hn } = window.Inventoros.Vue, Y = z({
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
}), gn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function _n(e, t, n) {
	try {
		let r = gn(), i = await fetch(t, {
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
	return _n("GET", `${Y.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function Z(e, t = {}) {
	return _n("POST", `${Y.actionUrl}/${e}`, t);
}
async function vn() {
	let e = await X("boot");
	return e.ok && (Y.riders = e.data.riders, Y.vehicles = e.data.vehicles, Y.users = e.data.users || [], Y.can = e.data.can, Y.accounts = !!e.data.accounts, Y.today = e.data.today, Y.ready = !0), e;
}
function Q(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: Y.currency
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
	class: "dsp-tiles dsp-noprint",
	style: { "margin-bottom": "16px" }
}, Dn = { class: "dsp-tile" }, On = { class: "dsp-tile" }, kn = { class: "dsp-tile" }, An = {
	key: 0,
	class: "dsp-tile"
}, jn = { key: 0 }, Mn = { key: 1 }, Nn = {
	key: 2,
	class: "dsp-card"
}, Pn = {
	key: 3,
	class: "dsp-card"
}, Fn = {
	key: 0,
	class: "dsp-muted"
}, In = {
	key: 1,
	class: "dsp-muted"
}, Ln = {
	key: 2,
	class: "dsp-table-wrap"
}, Rn = { class: "dsp-table" }, zn = ["onClick"], Bn = { class: "dsp-num" }, Vn = { class: "dsp-num" }, Hn = { class: "dsp-num" }, Un = {
	__name: "Runs",
	emits: [
		"open",
		"new",
		"riders"
	],
	setup(e, { emit: t }) {
		let n = t, r = B("active"), i = B([]), a = B(null), o = B(""), c = B(!0);
		async function l() {
			c.value = !0, o.value = "";
			let e = await X("runs", { status: r.value });
			c.value = !1, e.ok ? (i.value = e.data.runs, a.value = e.data.summary || null) : o.value = e.error;
		}
		let u = () => Y.riders.filter((e) => e.is_active).length;
		return on(r, l), L(l), (e, t) => (R(), O("div", null, [
			k("div", Cn, [k("label", wn, [t[4] ||= k("span", null, "Show", -1), q(k("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				k("option", { value: "active" }, "Loading and out for delivery", -1),
				k("option", { value: "settled" }, "Settled", -1),
				k("option", { value: "all" }, "All runs", -1)
			]], 512), [[G, r.value]])]), U(Y).can.manage && u() ? (R(), O("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : D("", !0)]),
			o.value ? (R(), O("p", Tn, H(o.value), 1)) : D("", !0),
			a.value && (a.value.runs_out || Number(a.value.balance) !== 0) ? (R(), O("div", En, [
				k("div", Dn, [
					t[5] ||= k("span", null, "Out now", -1),
					k("strong", null, H(a.value.runs_out), 1),
					t[6] ||= k("small", null, "run(s) on the road", -1)
				]),
				k("div", On, [
					t[7] ||= k("span", null, "Stops left", -1),
					k("strong", null, H(a.value.stops_left), 1),
					k("small", null, H(a.value.stops_done) + " done", 1)
				]),
				k("div", kn, [
					t[8] ||= k("span", null, "Cash in hand", -1),
					k("strong", null, H(U(Q)(a.value.cash_in_hand)), 1),
					t[9] ||= k("small", null, "collected, not handed in yet", -1)
				]),
				Number(a.value.balance) === 0 ? D("", !0) : (R(), O("div", An, [
					k("span", null, H(U(Y).can.manage ? "Rider balances" : "Your balance"), 1),
					k("strong", { class: I(Number(a.value.balance) > 0 ? "dsp-neg" : "") }, H(U(Q)(Math.abs(Number(a.value.balance)))), 3),
					U(Y).can.manage ? (R(), O("small", jn, H(Number(a.value.balance) > 0 ? "owed to the company" : "owed to riders"), 1)) : (R(), O("small", Mn, H(Number(a.value.balance) > 0 ? "you owe the company" : "the company owes you"), 1))
				]))
			])) : D("", !0),
			U(Y).can.manage && !u() ? (R(), O("div", Nn, [
				t[10] ||= k("h2", null, "Add a rider first", -1),
				t[11] ||= k("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (R(), O("div", Pn, [c.value ? (R(), O("p", Fn, "Loading...")) : i.value.length ? (R(), O("div", Ln, [k("table", Rn, [t[12] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Run"),
				k("th", null, "Date"),
				k("th", null, "Rider"),
				k("th", null, "Vehicle"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Stops"),
				k("th", { class: "dsp-num" }, "Left"),
				k("th", { class: "dsp-num" }, "Cash collected")
			])], -1), k("tbody", null, [(R(!0), O(s, null, V(i.value, (e) => (R(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, H(e.number), 9, zn)]),
				k("td", null, H(e.date), 1),
				k("td", null, H(e.rider), 1),
				k("td", null, H(e.vehicle || ""), 1),
				k("td", null, [k("span", { class: I(["dsp-badge", U(bn)[e.status]]) }, H(U(yn)[e.status]), 3)]),
				k("td", Bn, H(e.stops), 1),
				k("td", Vn, H(e.pending), 1),
				k("td", Hn, H(U(Q)(e.collected)), 1)
			]))), 128))])])])) : (R(), O("p", In, H(U(Y).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
		]));
	}
}, Wn = { class: "dsp-head" }, Gn = {
	key: 0,
	class: "dsp-grid"
}, Kn = { class: "dsp-field" }, qn = { class: "dsp-field" }, Jn = ["value"], Yn = { class: "dsp-field" }, Xn = ["value"], Zn = { class: "dsp-field" }, Qn = {
	key: 1,
	class: "dsp-muted"
}, $n = {
	key: 2,
	class: "dsp-muted"
}, er = {
	class: "dsp-field",
	style: {
		"max-width": "360px",
		"margin-bottom": "12px"
	}
}, tr = { class: "dsp-table-wrap" }, nr = { class: "dsp-table" }, rr = ["checked"], ir = ["value", "aria-label"], ar = {
	key: 0,
	class: "dsp-muted dsp-small"
}, or = { class: "dsp-num" }, sr = { class: "dsp-num" }, cr = {
	key: 4,
	class: "dsp-message dsp-message-bad"
}, lr = {
	class: "dsp-row",
	style: {
		"margin-top": "16px",
		"justify-content": "space-between"
	}
}, ur = ["disabled"], dr = {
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
		let n = e, r = t, i = T(() => Y.riders.filter((e) => e.is_active)), a = T(() => Y.vehicles.filter((e) => e.is_active)), o = z({
			date: Y.today,
			rider_id: i.value[0]?.id ?? null,
			vehicle_id: null,
			notes: ""
		}), c = B([]), l = B([]), u = B(""), d = B(""), f = B(!0), p = B(!1), m = T(() => {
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
		return L(y), (t, n) => (R(), O("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: J(b, ["prevent"])
		}, [
			k("div", Wn, [k("h2", null, H(e.runId ? "Add orders to the run" : "New run"), 1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? D("", !0) : (R(), O("div", Gn, [
				k("label", Kn, [n[7] ||= k("span", null, "Date", -1), q(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[K, o.date]])]),
				k("label", qn, [n[8] ||= k("span", null, "Rider", -1), q(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(R(!0), O(s, null, V(i.value, (e) => (R(), O("option", {
					key: e.id,
					value: e.id
				}, H(e.name), 9, Jn))), 128))], 512), [[G, o.rider_id]])]),
				k("label", Yn, [n[10] ||= k("span", null, "Vehicle (optional)", -1), q(k("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= k("option", { value: null }, "None", -1), (R(!0), O(s, null, V(a.value, (e) => (R(), O("option", {
					key: e.id,
					value: e.id
				}, H(e.name) + H(e.plate ? ` (${e.plate})` : ""), 9, Xn))), 128))], 512), [[G, o.vehicle_id]])]),
				k("label", Zn, [n[11] ||= k("span", null, "Note (optional)", -1), q(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[K, o.notes]])])
			])),
			n[19] ||= k("h3", null, "Orders to send", -1),
			f.value ? (R(), O("p", Qn, "Loading...")) : c.value.length ? (R(), O(s, { key: 3 }, [k("label", er, [n[12] ||= k("span", null, "Find an order", -1), q(k("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[K, u.value]])]), k("div", tr, [k("table", nr, [k("thead", null, [k("tr", null, [
				k("th", null, [k("input", {
					type: "checkbox",
					class: "dsp-check",
					checked: _.value,
					"aria-label": "Select all shown orders",
					onChange: v
				}, null, 40, rr)]),
				n[13] ||= k("th", null, "Order", -1),
				n[14] ||= k("th", null, "Customer", -1),
				n[15] ||= k("th", null, "Address", -1),
				n[16] ||= k("th", null, "Status", -1),
				n[17] ||= k("th", { class: "dsp-num" }, "Items", -1),
				n[18] ||= k("th", { class: "dsp-num" }, "To collect", -1)
			])]), k("tbody", null, [(R(!0), O(s, null, V(m.value, (e) => (R(), O("tr", { key: e.id }, [
				k("td", null, [q(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, ir), [[W, l.value]])]),
				k("td", null, H(e.number), 1),
				k("td", null, [j(H(e.customer), 1), e.phone ? (R(), O("div", ar, H(e.phone), 1)) : D("", !0)]),
				k("td", null, H(e.address || ""), 1),
				k("td", null, H(e.status), 1),
				k("td", or, H(e.items_count), 1),
				k("td", sr, H(U(Q)(e.due)), 1)
			]))), 128))])])])], 64)) : (R(), O("p", $n, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (R(), O("p", cr, H(d.value), 1)) : D("", !0),
			k("div", lr, [k("span", null, H(l.value.length) + " selected, " + H(U(Q)(g.value)) + " to collect", 1), k("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, H(e.runId ? "Add to run" : "Create run"), 9, ur)])
		], 32));
	}
}, fr = { class: "dsp-sign" }, pr = {
	__name: "SignaturePad",
	props: { modelValue: {
		type: String,
		default: ""
	} },
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = t, r = B(null), i = null, a = !1, o = !1;
		function s(e) {
			let t = r.value.getBoundingClientRect();
			return {
				x: (e.clientX - t.left) * (r.value.width / t.width),
				y: (e.clientY - t.top) * (r.value.height / t.height)
			};
		}
		function c() {
			i.fillStyle = "#ffffff", i.fillRect(0, 0, r.value.width, r.value.height);
		}
		function l(e) {
			e.preventDefault(), r.value.setPointerCapture?.(e.pointerId), a = !0;
			let { x: t, y: n } = s(e);
			i.beginPath(), i.moveTo(t, n), i.lineTo(t + .1, n + .1), i.stroke();
		}
		function u(e) {
			if (!a) return;
			e.preventDefault();
			let { x: t, y: n } = s(e);
			i.lineTo(t, n), i.stroke(), o = !0;
		}
		function d() {
			a && (a = !1, o && n("update:modelValue", r.value.toDataURL("image/png")));
		}
		function f() {
			o = !1, c(), n("update:modelValue", "");
		}
		return L(() => {
			i = r.value.getContext("2d"), i.lineWidth = 2.5, i.lineCap = "round", i.lineJoin = "round", i.strokeStyle = "#111111", c();
		}), (e, t) => (R(), O("div", fr, [k("canvas", {
			ref_key: "canvas",
			ref: r,
			width: "600",
			height: "200",
			class: "dsp-sign-box",
			role: "img",
			"aria-label": "Signature box: sign here with a finger",
			onPointerdown: l,
			onPointermove: u,
			onPointerup: d,
			onPointercancel: d,
			onPointerleave: d
		}, null, 544), k("button", {
			type: "button",
			class: "dsp-btn dsp-btn-small",
			style: { "margin-top": "6px" },
			onClick: f
		}, "Clear signature")]));
	}
}, mr = { style: { "margin-top": "16px" } }, hr = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, gr = {
	key: 1,
	class: "dsp-message dsp-message-ok dsp-noprint"
}, _r = {
	key: 2,
	class: "dsp-muted"
}, vr = {
	class: "dsp-head dsp-noprint",
	style: { "margin-top": "12px" }
}, yr = { style: {
	margin: "0",
	"font-size": "18px"
} }, br = { class: "dsp-row" }, xr = ["disabled"], Sr = ["disabled"], Cr = ["disabled"], wr = ["disabled"], Tr = ["disabled", "title"], Er = { class: "dsp-tiles dsp-noprint" }, Dr = { class: "dsp-tile" }, Or = { class: "dsp-tile" }, kr = { class: "dsp-tile" }, Ar = { class: "dsp-tile" }, jr = { key: 0 }, Mr = {
	key: 0,
	class: "dsp-tile"
}, Nr = {
	key: 0,
	class: "dsp-neg"
}, Pr = { key: 1 }, Fr = {
	key: 0,
	class: "dsp-muted dsp-noprint",
	style: { "margin-top": "12px" }
}, Ir = {
	key: 1,
	class: "dsp-muted",
	style: { "margin-top": "12px" }
}, Lr = { class: "dsp-head" }, Rr = { key: 0 }, zr = { key: 1 }, Br = {
	key: 2,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Vr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Hr = { class: "dsp-field" }, Ur = ["value"], Wr = { class: "dsp-field" }, Gr = ["value"], Kr = ["disabled"], qr = { class: "dsp-head" }, Jr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Yr = { class: "dsp-field" }, Xr = { class: "dsp-field" }, Zr = ["required"], Qr = {
	key: 0,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, $r = ["disabled"], ei = {
	class: "dsp-stops dsp-noprint",
	style: { "margin-top": "16px" }
}, ti = {
	key: 0,
	class: "dsp-muted"
}, ni = { class: "dsp-stop-top" }, ri = ["href"], ii = {
	key: 0,
	class: "dsp-muted"
}, ai = {
	key: 1,
	class: "dsp-due"
}, oi = {
	key: 2,
	class: "dsp-contact"
}, si = ["href"], ci = ["href"], li = ["href"], ui = ["href"], di = ["onSubmit"], fi = { class: "dsp-field" }, pi = {
	class: "dsp-row",
	style: { "margin-top": "8px" }
}, mi = ["disabled"], hi = ["onClick"], gi = {
	key: 4,
	class: "dsp-small"
}, _i = ["onClick"], vi = { class: "dsp-muted dsp-small" }, yi = {
	key: 5,
	class: "dsp-due"
}, bi = {
	key: 6,
	class: "dsp-due"
}, xi = {
	key: 7,
	class: "dsp-neg"
}, Si = {
	key: 8,
	class: "dsp-muted"
}, Ci = {
	key: 9,
	class: "dsp-small"
}, wi = ["onClick"], Ti = ["src", "alt"], Ei = {
	key: 11,
	class: "dsp-muted"
}, Di = {
	key: 12,
	class: "dsp-small"
}, Oi = ["href"], ki = { class: "dsp-grid" }, Ai = {
	key: 0,
	class: "dsp-field"
}, ji = {
	class: "dsp-row",
	style: {
		gap: "6px",
		"margin-top": "6px"
	}
}, Mi = ["onClick"], Ni = {
	key: 1,
	class: "dsp-field"
}, Pi = ["value"], Fi = {
	key: 2,
	class: "dsp-field"
}, Ii = {
	key: 3,
	class: "dsp-field"
}, Li = { class: "dsp-field" }, Ri = ["required"], zi = {
	class: "dsp-field",
	style: { "margin-top": "12px" }
}, Bi = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center",
	"margin-top": "12px",
	"min-height": "44px",
	cursor: "pointer"
} }, Vi = {
	key: 0,
	style: { "margin-top": "8px" }
}, Hi = {
	class: "dsp-grid",
	style: { "margin-top": "8px" }
}, Ui = ["onUpdate:modelValue", "max"], Wi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Gi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Ki = { class: "dsp-stop-actions" }, qi = ["disabled"], Ji = { class: "dsp-grid" }, Yi = { class: "dsp-field" }, Xi = { class: "dsp-field" }, Zi = ["value"], Qi = {
	key: 0,
	class: "dsp-field"
}, $i = { class: "dsp-field" }, ea = { class: "dsp-stop-actions" }, ta = ["disabled"], na = {
	key: 15,
	class: "dsp-stop-actions"
}, ra = ["onClick"], ia = ["onClick"], aa = ["onClick"], oa = [
	"disabled",
	"aria-label",
	"onClick"
], sa = [
	"disabled",
	"aria-label",
	"onClick"
], ca = {
	key: 16,
	class: "dsp-stop-actions"
}, la = ["disabled", "onClick"], ua = [
	"disabled",
	"aria-label",
	"onClick"
], da = [
	"disabled",
	"aria-label",
	"onClick"
], fa = {
	key: 17,
	class: "dsp-stop-actions"
}, pa = ["disabled", "onClick"], ma = {
	key: 18,
	class: "dsp-stop-actions"
}, ha = ["disabled", "onClick"], ga = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, _a = { key: 0 }, va = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, ya = { class: "dsp-table" }, ba = {
	key: 0,
	class: "dsp-small"
}, xa = { class: "dsp-num" }, Sa = { colspan: "5" }, Ca = { class: "dsp-num" }, wa = {
	__name: "RunDetail",
	props: { id: {
		type: Number,
		required: !0
	} },
	emits: ["back"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = B(null), a = B([]), o = B(""), c = B(""), l = B(!1), u = B(!1), d = z({
			id: null,
			status: "delivered",
			collected: "",
			method: "cash",
			reference: "",
			note: "",
			received_by: "",
			signature: "",
			partial: !1,
			refused: {}
		}), f = z({
			stop: null,
			text: ""
		}), p = z({}), m = z({
			open: !1,
			cash_handed: "",
			note: ""
		}), h = z({
			id: null,
			collected: "",
			method: "cash",
			reference: "",
			note: ""
		}), g = z({
			open: !1,
			rider_id: "",
			vehicle_id: ""
		}), _ = {
			cash: "Cash",
			bank_transfer: "Bank transfer",
			cheque: "Cheque"
		}, v = T(() => Y.can.manage), y = T(() => i.value?.status === "out" && (Y.can.manage || Y.can.deliver)), b = T(() => Number(m.cash_handed || 0) - Number(i.value?.cash || 0)), x = T(() => Number(i.value?.collected || 0) - Number(i.value?.cash || 0)), S = T(() => i.value?.status === "out" && i.value.pending === i.value.stops), ee = T(() => Y.riders.filter((e) => e.is_active && e.id !== i.value?.rider_id)), te = T(() => Y.vehicles.filter((e) => e.is_active));
		function ne(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function C() {
			let e = await X(`runs/${n.id}`);
			e.ok ? ne(e.data) : o.value = e.error;
		}
		async function w(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await Z(e, t);
			return u.value = !1, r.ok ? (ne(r.data), c.value = typeof n == "function" ? n(r.data) : n, !0) : (o.value = r.error, !1);
		}
		async function re() {
			await $(`Send ${i.value.number} out? Its ${i.value.stops} order(s) will be marked shipped.`, { danger: !1 }) && await w(`runs/${n.id}/dispatch`, {}, "The run is out for delivery.");
		}
		async function ie() {
			await $(`Cancel ${i.value.number}? Its orders go back to the waiting list.`) && await w(`runs/${n.id}/cancel`, {}, "Run cancelled.");
		}
		async function ae() {
			await $(`Call ${i.value.number} back? It returns to loading, where you can change its orders or cancel it. The orders stay marked shipped.`, { danger: !1 }) && await w(`runs/${n.id}/recall`, {}, "The run is back in loading.");
		}
		function oe() {
			o.value = "", c.value = "", Object.assign(g, {
				open: !0,
				rider_id: "",
				vehicle_id: i.value.vehicle_id || ""
			});
		}
		async function se() {
			await w(`runs/${n.id}/handover`, {
				rider_id: g.rider_id,
				vehicle_id: g.vehicle_id || null
			}, (e) => e.moved ? `${e.moved.stops} stop(s) moved to new run ${e.moved.number} for ${e.moved.rider}. Settle this run with ${i.value.rider} for the stops already done.` : `The run now belongs to ${i.value.rider}.`) && (g.open = !1);
		}
		async function ce(e) {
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
				signature: "",
				partial: !1,
				refused: {}
			});
		}
		function le(e) {
			o.value = "", c.value = "", Object.assign(f, {
				stop: e.id,
				text: e.order?.delivery_note || ""
			});
		}
		async function ue(e) {
			u.value = !0;
			let t = await Z(`customers/${e.order.customer_id}/note`, { note: f.text || null });
			u.value = !1, t.ok ? (f.stop = null, c.value = "Delivery note saved. It will show on every delivery to this customer.", C()) : o.value = t.error;
		}
		async function de(e) {
			if (p[e.id]) {
				delete p[e.id];
				return;
			}
			let t = await X(`stops/${e.id}/signature`);
			t.ok && t.data.signature ? p[e.id] = t.data.signature : o.value = t.error || "The signature could not be loaded.";
		}
		function fe() {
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
		let pe = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e)}`, me = (e) => `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;
		function N(e) {
			let t = String(e || "").replace(/\D/g, "");
			return t.length < 9 ? "" : t.startsWith("00") ? t.slice(2) : t.startsWith("0") ? `92${t.slice(1)}` : t;
		}
		let P = (e, t) => `https://wa.me/${N(e)}?text=${encodeURIComponent(t)}`;
		function he(e) {
			let t = Number(e.order?.due || 0);
			return `Assalam o Alaikum. Your order ${e.order?.number} from ${Y.organization} is on the way with our rider ${i.value.rider}.` + (t > 0 ? ` Amount to pay: ${Q(t)}.` : "");
		}
		function ge(e) {
			let t = [`${Y.organization}: delivery receipt`, `Order ${e.order?.number}, delivered ${String(e.done_at || "").slice(0, 10)}`];
			return (e.order?.items || []).forEach((e) => t.push(`${e.quantity} x ${e.name}`)), e.refused && t.push(`Not taken: ${e.refused}`), t.push(`Received: ${Q(e.collected)}${Number(e.collected) > 0 ? ` (${_[e.method] || e.method})` : ""}`), Number(e.order?.due || 0) > 0 && t.push(`Balance: ${Q(e.order.due)}`), e.received_by && t.push(`Received by: ${e.received_by}`), t.push("Thank you."), t.join("\n");
		}
		async function F(e, t) {
			await w(`stops/${e.id}/move`, { direction: t }, "");
		}
		async function _e() {
			u.value = !0;
			let e = await fe();
			await w(`stops/${d.id}/result`, {
				status: d.status,
				received_by: d.status === "delivered" && d.received_by || null,
				signature: d.status === "delivered" && d.signature || null,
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
		async function ve(e) {
			await w(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function ye() {
			o.value = "", c.value = "", Object.assign(m, {
				open: !0,
				cash_handed: String(Number(i.value.cash || 0)),
				note: ""
			});
		}
		async function be() {
			await w(`runs/${n.id}/settle`, {
				cash_handed: m.cash_handed,
				note: m.note || null
			}, "Run settled.") && (m.open = !1, vn());
		}
		function xe(e) {
			o.value = "", c.value = "", d.id = null, Object.assign(h, {
				id: e.id,
				collected: String(Number(e.collected || 0)),
				method: e.method || "cash",
				reference: "",
				note: ""
			});
		}
		async function Se() {
			await w(`stops/${h.id}/correct`, {
				collected: h.collected === "" ? 0 : h.collected,
				method: h.method,
				reference: h.method === "cash" ? null : h.reference || null,
				note: h.note
			}, "Payment corrected. The order payment was replaced.") && (h.id = null);
		}
		function Ce() {
			l.value = !1, c.value = "Orders added.", C();
		}
		let we = () => window.print();
		return L(C), (e, t) => (R(), O("div", mr, [
			k("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (R(), O("p", hr, H(o.value), 1)) : D("", !0),
			c.value ? (R(), O("p", gr, H(c.value), 1)) : D("", !0),
			!i.value && !o.value ? (R(), O("p", _r, "Loading...")) : D("", !0),
			i.value ? (R(), O(s, { key: 3 }, [l.value ? (R(), E(dr, {
				key: 0,
				"run-id": i.value.id,
				onSaved: Ce,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (R(), O(s, { key: 1 }, [
				k("div", vr, [k("h2", yr, [j(H(i.value.number) + " ", 1), k("span", { class: I(["dsp-badge", U(bn)[i.value.status]]) }, H(U(yn)[i.value.status]), 3)]), k("div", br, [
					k("button", {
						type: "button",
						class: "dsp-btn",
						onClick: we
					}, "Print load sheet"),
					v.value && i.value.status === "open" ? (R(), O(s, { key: 0 }, [
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[2] ||= (e) => l.value = !0
						}, "Add orders"),
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-danger",
							disabled: u.value,
							onClick: ie
						}, "Cancel run", 8, xr),
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value || !i.value.stops,
							onClick: re
						}, "Send out", 8, Sr)
					], 64)) : D("", !0),
					v.value && i.value.status === "out" && !m.open && !g.open ? (R(), O(s, { key: 1 }, [S.value ? (R(), O("button", {
						key: 0,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: ae
					}, "Call back", 8, Cr)) : D("", !0), i.value.pending > 0 ? (R(), O("button", {
						key: 1,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: oe
					}, "Hand over", 8, wr)) : D("", !0)], 64)) : D("", !0),
					v.value && i.value.status === "out" && !m.open ? (R(), O("button", {
						key: 2,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: ye
					}, " Settle cash ", 8, Tr)) : D("", !0)
				])]),
				k("div", Er, [
					k("div", Dr, [
						t[24] ||= k("span", null, "Rider", -1),
						k("strong", null, H(i.value.rider), 1),
						k("small", null, H(i.value.vehicle || "No vehicle") + " · " + H(i.value.date), 1)
					]),
					k("div", Or, [
						t[25] ||= k("span", null, "Stops", -1),
						k("strong", null, H(i.value.stops), 1),
						k("small", null, H(i.value.delivered) + " delivered, " + H(i.value.failed + i.value.returned) + " not, " + H(i.value.pending) + " left", 1)
					]),
					k("div", kr, [t[26] ||= k("span", null, "Still to collect", -1), k("strong", null, H(U(Q)(i.value.to_collect)), 1)]),
					k("div", Ar, [
						t[27] ||= k("span", null, "Cash collected", -1),
						k("strong", null, H(U(Q)(i.value.cash)), 1),
						x.value > 0 ? (R(), O("small", jr, "plus " + H(U(Q)(x.value)) + " by bank or cheque", 1)) : D("", !0)
					]),
					i.value.status === "settled" ? (R(), O("div", Mr, [
						t[28] ||= k("span", null, "Cash handed in", -1),
						k("strong", null, H(U(Q)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (R(), O("small", Pr, "Matches")) : (R(), O("small", Nr, H(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + H(U(Q)(Math.abs(Number(i.value.difference)))), 1))
					])) : D("", !0)
				]),
				i.value.status === "out" && v.value && i.value.pending > 0 ? (R(), O("p", Fr, " Mark all " + H(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : D("", !0),
				i.value.settle_note ? (R(), O("p", Ir, "Settlement note: " + H(i.value.settle_note), 1)) : D("", !0),
				g.open ? (R(), O("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: J(se, ["prevent"])
				}, [
					k("div", Lr, [k("h2", null, "Hand " + H(i.value.number) + " over to another rider", 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => g.open = !1
					}, "Cancel")]),
					S.value ? (R(), O("p", Rr, "No stop is marked yet, so the whole run moves to the new rider.")) : (R(), O("p", zr, H(i.value.rider) + " keeps this run with the " + H(i.value.stops - i.value.pending) + " stop(s) already marked, to settle that cash. The " + H(i.value.pending) + " stop(s) still to deliver move to a new run for the new rider. ", 1)),
					ee.value.length ? D("", !0) : (R(), O("p", Br, "There is no other active rider. Add one under Riders and vehicles.")),
					k("div", Vr, [k("label", Hr, [t[30] ||= k("span", null, "New rider", -1), q(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => g.rider_id = e,
						class: "dsp-input",
						required: ""
					}, [t[29] ||= k("option", {
						value: "",
						disabled: ""
					}, "Choose a rider", -1), (R(!0), O(s, null, V(ee.value, (e) => (R(), O("option", {
						key: e.id,
						value: e.id
					}, H(e.name), 9, Ur))), 128))], 512), [[G, g.rider_id]])]), k("label", Wr, [t[32] ||= k("span", null, "Vehicle", -1), q(k("select", {
						"onUpdate:modelValue": t[5] ||= (e) => g.vehicle_id = e,
						class: "dsp-input"
					}, [t[31] ||= k("option", { value: "" }, "No vehicle", -1), (R(!0), O(s, null, V(te.value, (e) => (R(), O("option", {
						key: e.id,
						value: e.id
					}, H(e.name) + H(e.plate ? ` (${e.plate})` : ""), 9, Gr))), 128))], 512), [[G, g.vehicle_id]])])]),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value || !g.rider_id
					}, "Hand over", 8, Kr)
				], 32)) : D("", !0),
				m.open ? (R(), O("form", {
					key: 3,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: J(be, ["prevent"])
				}, [
					k("div", qr, [k("h2", null, "Settle cash for " + H(i.value.number), 1), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[6] ||= (e) => m.open = !1
					}, "Cancel")]),
					k("p", null, [
						j(" The stops say " + H(i.value.rider) + " collected ", 1),
						k("strong", null, H(U(Q)(i.value.cash)), 1),
						t[33] ||= j(" in cash. ", -1),
						x.value > 0 ? (R(), O(s, { key: 0 }, [j("Another " + H(U(Q)(x.value)) + " was paid by bank transfer or cheque and is not counted here.", 1)], 64)) : D("", !0)
					]),
					k("div", Jr, [k("label", Yr, [t[34] ||= k("span", null, "Cash handed in", -1), q(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => m.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[K, m.cash_handed]])]), k("label", Xr, [k("span", null, "Note" + H(Math.abs(b.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), q(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => m.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(b.value) >= .005
					}, null, 8, Zr), [[K, m.note]])])]),
					Math.abs(b.value) >= .005 ? (R(), O("p", Qr, H(b.value < 0 ? "Short by" : "Over by") + " " + H(U(Q)(Math.abs(b.value))) + ". " + H(b.value < 0 ? `${i.value.rider} will owe this amount.` : `This amount will be owed to ${i.value.rider}.`) + " It goes on the rider's balance" + H(U(Y).accounts ? " and is posted to Accounts (Employee advances)" : "") + ". ", 1)) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, $r)
				], 32)) : D("", !0),
				k("div", ei, [a.value.length ? D("", !0) : (R(), O("p", ti, "This run has no orders.")), (R(!0), O(s, null, V(a.value, (e, n) => (R(), O("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					k("div", ni, [k("strong", null, H(n + 1) + ". " + H(e.order?.customer || "Order"), 1), k("span", { class: I(["dsp-badge", U(Sn)[e.status]]) }, H(U(xn)[e.status]), 3)]),
					k("p", null, [j(H(e.order?.number), 1), e.order?.phone ? (R(), O(s, { key: 0 }, [t[35] ||= j(" · ", -1), k("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, H(e.order.phone), 9, ri)], 64)) : D("", !0)]),
					e.order?.address ? (R(), O("p", ii, H(e.order.address), 1)) : D("", !0),
					e.order?.delivery_note && f.stop !== e.id ? (R(), O("p", ai, " Delivery note: " + H(e.order.delivery_note), 1)) : D("", !0),
					e.order?.address || e.order?.phone ? (R(), O("div", oi, [
						e.order?.phone ? (R(), O("a", {
							key: 0,
							href: `tel:${e.order.phone}`,
							class: "dsp-btn"
						}, "Call", 8, si)) : D("", !0),
						e.status === "pending" && i.value.status === "out" && N(e.order?.phone) ? (R(), O("a", {
							key: 1,
							href: P(e.order.phone, he(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn",
							title: "Opens WhatsApp with a ready message: your order is on the way"
						}, "WhatsApp", 8, ci)) : D("", !0),
						e.status === "delivered" && N(e.order?.phone) ? (R(), O("a", {
							key: 2,
							href: P(e.order.phone, ge(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn",
							title: "Opens WhatsApp with the delivery receipt ready to send"
						}, "Send receipt", 8, li)) : D("", !0),
						e.order?.address ? (R(), O("a", {
							key: 3,
							href: pe(e.order.address),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn"
						}, "Map", 8, ui)) : D("", !0)
					])) : D("", !0),
					f.stop === e.id ? (R(), O("form", {
						key: 3,
						style: { "margin-top": "10px" },
						onSubmit: J((t) => ue(e), ["prevent"])
					}, [k("label", fi, [k("span", null, "Delivery note for " + H(e.order?.customer) + " (shown on every delivery)", 1), q(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => f.text = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						placeholder: "Back gate, after 2 pm, ask for Imran"
					}, null, 512), [[K, f.text]])]), k("div", pi, [k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-small dsp-btn-primary",
						disabled: u.value
					}, "Save note", 8, mi), k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: (e) => f.stop = null
					}, "Cancel", 8, hi)])], 40, di)) : e.order?.customer_id && (v.value || y.value) ? (R(), O("p", gi, [k("button", {
						type: "button",
						class: "dsp-link",
						onClick: (t) => le(e)
					}, H(e.order.delivery_note ? "Change delivery note" : "Add a delivery note for this customer"), 9, _i)])) : D("", !0),
					k("p", vi, [(R(!0), O(s, null, V(e.order?.items || [], (e, t) => (R(), O(s, { key: t }, [j(H(t ? ", " : "") + H(e.quantity) + " x " + H(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (R(), O("p", yi, "To collect: " + H(U(Q)(e.order?.due)), 1)) : e.status === "delivered" ? (R(), O("p", bi, [j(" Collected: " + H(U(Q)(e.collected)), 1), Number(e.collected) > 0 && e.method !== "cash" ? (R(), O(s, { key: 0 }, [j(" (" + H(_[e.method] || e.method) + ")", 1)], 64)) : D("", !0)])) : D("", !0),
					e.refused ? (R(), O("p", xi, "Not taken: " + H(e.refused) + ". A return is waiting under Returns.", 1)) : D("", !0),
					e.received_by ? (R(), O("p", Si, "Received by: " + H(e.received_by), 1)) : D("", !0),
					e.signed ? (R(), O("p", Ci, [k("button", {
						type: "button",
						class: "dsp-link",
						onClick: (t) => de(e)
					}, H(p[e.id] ? "Hide signature" : "Show signature"), 9, wi)])) : D("", !0),
					p[e.id] ? (R(), O("img", {
						key: 10,
						src: p[e.id],
						alt: `Signature of ${e.received_by || "the receiver"}`,
						class: "dsp-sign-image"
					}, null, 8, Ti)) : D("", !0),
					e.note ? (R(), O("p", Ei, "Note: " + H(e.note), 1)) : D("", !0),
					e.lat !== null && e.lat !== void 0 ? (R(), O("p", Di, [k("a", {
						href: me(e),
						target: "_blank",
						rel: "noopener",
						class: "dsp-link"
					}, "Where it was marked", 8, Oi)])) : D("", !0),
					d.id === e.id ? (R(), O("form", {
						key: 13,
						style: { "margin-top": "12px" },
						onSubmit: J(_e, ["prevent"])
					}, [
						k("div", ki, [
							d.status === "delivered" ? (R(), O("label", Ai, [
								t[36] ||= k("span", null, "Amount collected", -1),
								q(k("input", {
									"onUpdate:modelValue": t[10] ||= (e) => d.collected = e,
									type: "number",
									min: "0",
									step: "0.01",
									inputmode: "decimal",
									class: "dsp-input dsp-num"
								}, null, 512), [[K, d.collected]]),
								k("span", ji, [k("button", {
									type: "button",
									class: "dsp-btn dsp-btn-small",
									onClick: (t) => d.collected = String(Number(e.order?.due || 0))
								}, "Full amount", 8, Mi), k("button", {
									type: "button",
									class: "dsp-btn dsp-btn-small",
									onClick: t[11] ||= (e) => d.collected = "0"
								}, "Nothing now")])
							])) : D("", !0),
							d.status === "delivered" ? (R(), O("label", Ni, [t[37] ||= k("span", null, "Paid by", -1), q(k("select", {
								"onUpdate:modelValue": t[12] ||= (e) => d.method = e,
								class: "dsp-input"
							}, [(R(), O(s, null, V(_, (e, t) => k("option", {
								key: t,
								value: t
							}, H(e), 9, Pi)), 64))], 512), [[G, d.method]])])) : D("", !0),
							d.status === "delivered" && d.method !== "cash" ? (R(), O("label", Fi, [k("span", null, H(d.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), q(k("input", {
								"onUpdate:modelValue": t[13] ||= (e) => d.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[K, d.reference]])])) : D("", !0),
							d.status === "delivered" ? (R(), O("label", Ii, [t[38] ||= k("span", null, "Received by (name, optional)", -1), q(k("input", {
								"onUpdate:modelValue": t[14] ||= (e) => d.received_by = e,
								type: "text",
								class: "dsp-input",
								maxlength: "120",
								autocomplete: "off"
							}, null, 512), [[K, d.received_by]])])) : D("", !0),
							k("label", Li, [k("span", null, H(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), q(k("input", {
								"onUpdate:modelValue": t[15] ||= (e) => d.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: d.status !== "delivered"
							}, null, 8, Ri), [[K, d.note]])])
						]),
						d.status === "delivered" ? (R(), O(s, { key: 0 }, [
							k("div", zi, [t[39] ||= k("span", null, "Receiver's signature (optional)", -1), M(pr, {
								modelValue: d.signature,
								"onUpdate:modelValue": t[16] ||= (e) => d.signature = e
							}, null, 8, ["modelValue"])]),
							k("label", Bi, [q(k("input", {
								"onUpdate:modelValue": t[17] ||= (e) => d.partial = e,
								type: "checkbox",
								class: "dsp-check"
							}, null, 512), [[W, d.partial]]), t[40] ||= k("span", null, "The customer did not take everything", -1)]),
							d.partial ? (R(), O("div", Vi, [t[41] ||= k("p", { class: "dsp-muted dsp-small" }, "How many of each were NOT taken? Change the amount collected to what was really paid.", -1), k("div", Hi, [(R(!0), O(s, null, V(e.order?.items || [], (e) => (R(), O("label", {
								key: e.id,
								class: "dsp-field"
							}, [k("span", null, H(e.name) + " (of " + H(e.quantity) + ")", 1), q(k("input", {
								"onUpdate:modelValue": (t) => d.refused[e.id] = t,
								type: "number",
								min: "0",
								max: e.quantity,
								step: "1",
								inputmode: "numeric",
								class: "dsp-input dsp-num",
								placeholder: "0"
							}, null, 8, Ui), [[K, d.refused[e.id]]])]))), 128))])])) : D("", !0),
							d.method === "cash" ? D("", !0) : (R(), O("p", Wi, " This amount is recorded on the order but is not counted in the cash you hand in. "))
						], 64)) : D("", !0),
						d.status === "returned" ? (R(), O("p", Gi, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : D("", !0),
						k("div", Ki, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, H(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, qi), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[18] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : h.id === e.id ? (R(), O("form", {
						key: 14,
						style: { "margin-top": "12px" },
						onSubmit: J(Se, ["prevent"])
					}, [
						k("div", Ji, [
							k("label", Yi, [t[42] ||= k("span", null, "Amount really collected", -1), q(k("input", {
								"onUpdate:modelValue": t[19] ||= (e) => h.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num",
								required: ""
							}, null, 512), [[K, h.collected]])]),
							k("label", Xi, [t[43] ||= k("span", null, "Paid by", -1), q(k("select", {
								"onUpdate:modelValue": t[20] ||= (e) => h.method = e,
								class: "dsp-input"
							}, [(R(), O(s, null, V(_, (e, t) => k("option", {
								key: t,
								value: t
							}, H(e), 9, Zi)), 64))], 512), [[G, h.method]])]),
							h.method === "cash" ? D("", !0) : (R(), O("label", Qi, [k("span", null, H(h.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), q(k("input", {
								"onUpdate:modelValue": t[21] ||= (e) => h.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[K, h.reference]])])),
							k("label", $i, [t[44] ||= k("span", null, "Why is it being corrected?", -1), q(k("input", {
								"onUpdate:modelValue": t[22] ||= (e) => h.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: ""
							}, null, 512), [[K, h.note]])])
						]),
						t[45] ||= k("p", {
							class: "dsp-muted dsp-small",
							style: { "margin-top": "8px" }
						}, " The payment recorded on the order is voided and the right amount is recorded in its place. ", -1),
						k("div", ea, [k("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, "Save correction", 8, ta), k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[23] ||= (e) => h.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && y.value ? (R(), O("div", na, [
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => A(e, "delivered")
						}, "Delivered", 8, ra),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "failed")
						}, "Not delivered", 8, ia),
						k("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => A(e, "returned")
						}, "Returned", 8, aa),
						n > 0 ? (R(), O("button", {
							key: 0,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} up`,
							title: "Move up",
							onClick: (t) => F(e, "up")
						}, "↑", 8, oa)) : D("", !0),
						n < a.value.length - 1 ? (R(), O("button", {
							key: 1,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} down`,
							title: "Move down",
							onClick: (t) => F(e, "down")
						}, "↓", 8, sa)) : D("", !0)
					])) : v.value && i.value.status === "open" ? (R(), O("div", ca, [
						k("button", {
							type: "button",
							class: "dsp-btn dsp-btn-small",
							style: {
								flex: "0 0 auto",
								height: "30px"
							},
							disabled: u.value,
							onClick: (t) => ce(e)
						}, "Take off the run", 8, la),
						n > 0 ? (R(), O("button", {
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
							onClick: (t) => F(e, "up")
						}, "↑", 8, ua)) : D("", !0),
						n < a.value.length - 1 ? (R(), O("button", {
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
							onClick: (t) => F(e, "down")
						}, "↓", 8, da)) : D("", !0)
					])) : v.value && i.value.status === "out" && e.status === "delivered" ? (R(), O("div", fa, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => xe(e)
					}, "Wrong amount or method: correct it", 8, pa)])) : v.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (R(), O("div", ma, [k("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ve(e)
					}, "Marked by mistake: put back", 8, ha)])) : D("", !0)
				]))), 128))]),
				k("div", ga, [
					k("h2", null, "Load sheet " + H(i.value.number), 1),
					k("p", null, [j(H(U(Y).organization) + " · " + H(i.value.date) + " · Rider: " + H(i.value.rider), 1), i.value.vehicle ? (R(), O(s, { key: 0 }, [j(" · Vehicle: " + H(i.value.vehicle), 1)], 64)) : D("", !0)]),
					i.value.notes ? (R(), O("p", _a, "Note: " + H(i.value.notes), 1)) : D("", !0),
					k("div", va, [k("table", ya, [
						t[48] ||= k("thead", null, [k("tr", null, [
							k("th", null, "#"),
							k("th", null, "Order"),
							k("th", null, "Customer"),
							k("th", null, "Address"),
							k("th", null, "Items"),
							k("th", { class: "dsp-num" }, "To collect"),
							k("th", null, "Received by (sign)")
						])], -1),
						k("tbody", null, [(R(!0), O(s, null, V(a.value, (e, n) => (R(), O("tr", { key: e.id }, [
							k("td", null, H(n + 1), 1),
							k("td", null, H(e.order?.number), 1),
							k("td", null, [j(H(e.order?.customer), 1), e.order?.phone ? (R(), O("div", ba, H(e.order.phone), 1)) : D("", !0)]),
							k("td", null, H(e.order?.address || ""), 1),
							k("td", null, [(R(!0), O(s, null, V(e.order?.items || [], (e, t) => (R(), O("div", { key: t }, H(e.quantity) + " x " + H(e.name), 1))), 128))]),
							k("td", xa, H(U(Q)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[46] ||= k("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						k("tfoot", null, [k("tr", null, [
							k("td", Sa, H(a.value.length) + " order(s)", 1),
							k("td", Ca, H(U(Q)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[47] ||= k("td", null, null, -1)
						])])
					])]),
					t[49] ||= k("div", { class: "dsp-sheet-foot" }, [
						k("span", null, "Loaded by"),
						k("span", null, "Rider"),
						k("span", null, "Cash received by")
					], -1)
				])
			], 64))], 64)) : D("", !0)
		]));
	}
}, Ta = { style: { "margin-top": "16px" } }, Ea = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Da = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, Oa = { class: "dsp-head" }, ka = { class: "dsp-grid" }, Aa = { class: "dsp-field" }, ja = { class: "dsp-field" }, Ma = { class: "dsp-field" }, Na = ["value"], Pa = { class: "dsp-field" }, Fa = { class: "dsp-head" }, Ia = { class: "dsp-grid" }, La = { class: "dsp-field" }, Ra = { class: "dsp-field" }, za = { class: "dsp-field" }, Ba = {
	key: 4,
	class: "dsp-card",
	style: { "margin-bottom": "16px" }
}, Va = { class: "dsp-head" }, Ha = {
	key: 0,
	class: "dsp-neg"
}, Ua = { key: 1 }, Wa = {
	key: 2,
	class: "dsp-muted"
}, Ga = { class: "dsp-grid" }, Ka = { class: "dsp-field" }, qa = { class: "dsp-field" }, Ja = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Ya = ["disabled"], Xa = {
	key: 4,
	class: "dsp-table-wrap",
	style: { "margin-top": "16px" }
}, Za = { class: "dsp-table" }, Qa = { class: "dsp-num" }, $a = { class: "dsp-num" }, eo = { class: "dsp-two" }, to = { class: "dsp-card" }, no = { class: "dsp-head" }, ro = {
	key: 0,
	class: "dsp-muted"
}, io = {
	key: 1,
	class: "dsp-table-wrap"
}, ao = { class: "dsp-table" }, oo = { class: "dsp-num" }, so = ["onClick"], co = ["onClick"], lo = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, uo = { class: "dsp-head" }, fo = {
	key: 0,
	class: "dsp-muted"
}, po = {
	key: 1,
	class: "dsp-table-wrap"
}, mo = { class: "dsp-table" }, ho = ["onClick"], go = {
	__name: "People",
	setup(e) {
		let t = B(""), n = B(""), r = z({
			open: !1,
			id: null,
			name: "",
			phone: "",
			user_id: null,
			is_active: !0
		}), i = z({
			open: !1,
			id: null,
			name: "",
			plate: "",
			is_active: !0
		}), a = z({
			open: !1,
			id: null,
			entries: [],
			amount: "",
			note: "",
			busy: !1
		}), o = T(() => Y.riders.find((e) => e.id === a.id) || null), c = {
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
			a.busy = !1, e.ok ? (Y.riders = e.data.riders, a.entries = e.data.entries, a.amount = String(Math.abs(Number(o.value?.balance || 0)) || ""), a.note = "", n.value = "Saved.") : t.value = e.error;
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
			e.ok ? (Y.riders = e.data.riders, r.open = !1, n.value = "Rider saved.") : t.value = e.error;
		}
		async function g() {
			t.value = "";
			let e = await Z(i.id ? `vehicles/${i.id}` : "vehicles", {
				name: i.name,
				plate: i.plate || null,
				is_active: i.is_active
			});
			e.ok ? (Y.vehicles = e.data.vehicles, i.open = !1, n.value = "Vehicle saved.") : t.value = e.error;
		}
		let _ = (e) => Y.users.find((t) => t.id === e)?.name || "";
		return (e, v) => (R(), O("div", Ta, [
			t.value ? (R(), O("p", Ea, H(t.value), 1)) : D("", !0),
			n.value ? (R(), O("p", Da, H(n.value), 1)) : D("", !0),
			r.open ? (R(), O("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: J(h, ["prevent"])
			}, [
				k("div", Oa, [k("h2", null, H(r.id ? "Edit rider" : "New rider"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				k("div", ka, [
					k("label", Aa, [v[14] ||= k("span", null, "Name", -1), q(k("input", {
						"onUpdate:modelValue": v[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[K, r.name]])]),
					k("label", ja, [v[15] ||= k("span", null, "Phone (optional)", -1), q(k("input", {
						"onUpdate:modelValue": v[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[K, r.phone]])]),
					k("label", Ma, [v[17] ||= k("span", null, "Signs in as (optional)", -1), q(k("select", {
						"onUpdate:modelValue": v[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [v[16] ||= k("option", { value: null }, "No login: the office marks the stops", -1), (R(!0), O(s, null, V(U(Y).users, (e) => (R(), O("option", {
						key: e.id,
						value: e.id
					}, H(e.name), 9, Na))), 128))], 512), [[G, r.user_id]])]),
					k("label", Pa, [v[19] ||= k("span", null, "Status", -1), q(k("select", {
						"onUpdate:modelValue": v[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...v[18] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[G, r.is_active]])])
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
			i.open ? (R(), O("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: J(g, ["prevent"])
			}, [
				k("div", Fa, [k("h2", null, H(i.id ? "Edit vehicle" : "New vehicle"), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				k("div", Ia, [
					k("label", La, [v[22] ||= k("span", null, "Name", -1), q(k("input", {
						"onUpdate:modelValue": v[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[K, i.name]])]),
					k("label", Ra, [v[23] ||= k("span", null, "Number plate (optional)", -1), q(k("input", {
						"onUpdate:modelValue": v[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[K, i.plate]])]),
					k("label", za, [v[25] ||= k("span", null, "Status", -1), q(k("select", {
						"onUpdate:modelValue": v[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...v[24] ||= [k("option", { value: !0 }, "Active", -1), k("option", { value: !1 }, "Not active", -1)]], 512), [[G, i.is_active]])])
				]),
				v[26] ||= k("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : D("", !0),
			a.open && o.value ? (R(), O("div", Ba, [
				k("div", Va, [k("h2", null, "Balance of " + H(o.value.name), 1), k("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[9] ||= (e) => a.open = !1
				}, "Close")]),
				f(o.value) ? (R(), O("p", Ha, H(o.value.name) + " owes " + H(U(Q)(o.value.balance)) + ".", 1)) : p(o.value) ? (R(), O("p", Ua, H(o.value.name) + " is owed " + H(U(Q)(Math.abs(Number(o.value.balance)))) + ".", 1)) : (R(), O("p", Wa, "Nothing is owed either way.")),
				f(o.value) || p(o.value) ? (R(), O("form", {
					key: 3,
					style: { "margin-top": "12px" },
					onSubmit: J(d, ["prevent"])
				}, [
					k("div", Ga, [k("label", Ka, [k("span", null, H(f(o.value) ? "Cash the rider pays back now" : "Cash paid to the rider now"), 1), q(k("input", {
						"onUpdate:modelValue": v[10] ||= (e) => a.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[K, a.amount]])]), k("label", qa, [v[27] ||= k("span", null, "Note (optional)", -1), q(k("input", {
						"onUpdate:modelValue": v[11] ||= (e) => a.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500"
					}, null, 512), [[K, a.note]])])]),
					U(Y).accounts ? (R(), O("p", Ja, "Posted to Accounts: Cash in hand and Employee advances.")) : D("", !0),
					k("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: a.busy
					}, H(f(o.value) ? "Record cash received" : "Record cash paid"), 9, Ya)
				], 32)) : D("", !0),
				a.entries.length ? (R(), O("div", Xa, [k("table", Za, [v[28] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", null, "What"),
					k("th", null, "Run"),
					k("th", null, "Note"),
					k("th", { class: "dsp-num" }, "Rider owes"),
					k("th", { class: "dsp-num" }, "Rider is owed")
				])], -1), k("tbody", null, [(R(!0), O(s, null, V(a.entries, (e) => (R(), O("tr", { key: e.id }, [
					k("td", null, H(e.date), 1),
					k("td", null, H(c[e.kind] || e.kind), 1),
					k("td", null, H(e.run || ""), 1),
					k("td", null, H(e.note || ""), 1),
					k("td", Qa, H(Number(e.amount) > 0 ? U(Q)(e.amount) : ""), 1),
					k("td", $a, H(Number(e.amount) < 0 ? U(Q)(Math.abs(Number(e.amount))) : ""), 1)
				]))), 128))])])])) : D("", !0)
			])) : D("", !0),
			k("div", eo, [k("div", to, [k("div", no, [v[29] ||= k("h2", null, "Riders", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[12] ||= (e) => l()
			}, "Add rider")]), U(Y).riders.length ? (R(), O("div", io, [k("table", ao, [v[30] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Phone"),
				k("th", null, "Signs in as"),
				k("th", null, "Status"),
				k("th", { class: "dsp-num" }, "Balance"),
				k("th")
			])], -1), k("tbody", null, [(R(!0), O(s, null, V(U(Y).riders, (e) => (R(), O("tr", { key: e.id }, [
				k("td", null, H(e.name), 1),
				k("td", null, H(e.phone || ""), 1),
				k("td", null, H(e.user_id ? _(e.user_id) : ""), 1),
				k("td", null, [k("span", { class: I(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, H(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", oo, [k("button", {
					type: "button",
					class: I(["dsp-link", { "dsp-neg": f(e) }]),
					onClick: (t) => u(e)
				}, H(f(e) ? `Owes ${U(Q)(e.balance)}` : p(e) ? `Owed ${U(Q)(Math.abs(Number(e.balance)))}` : "Nothing owed"), 11, so)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => l(e)
				}, "Edit", 8, co)])
			]))), 128))])])])) : (R(), O("p", ro, "No riders yet."))]), k("div", lo, [k("div", uo, [v[31] ||= k("h2", null, "Vehicles", -1), k("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[13] ||= (e) => m()
			}, "Add vehicle")]), U(Y).vehicles.length ? (R(), O("div", po, [k("table", mo, [v[32] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Number plate"),
				k("th", null, "Status"),
				k("th")
			])], -1), k("tbody", null, [(R(!0), O(s, null, V(U(Y).vehicles, (e) => (R(), O("tr", { key: e.id }, [
				k("td", null, H(e.name), 1),
				k("td", null, H(e.plate || ""), 1),
				k("td", null, [k("span", { class: I(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, H(e.is_active ? "Active" : "Not active"), 3)]),
				k("td", null, [k("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => m(e)
				}, "Edit", 8, ho)])
			]))), 128))])])])) : (R(), O("p", fo, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, _o = { class: "dsp" }, vo = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, yo = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, bo = ["aria-current", "onClick"], xo = {
	key: 2,
	class: "dsp-muted"
}, So = {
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
		Y.dataUrl = i.dataUrl, Y.actionUrl = i.actionUrl, Y.currency = i.currency, Y.organization = i.organization;
		let a = T(() => [{
			name: "runs",
			label: Y.can.manage ? "Runs" : "My runs"
		}, ...Y.can.manage ? [{
			name: "riders",
			label: "Riders and vehicles"
		}] : []]), o = B("runs"), c = B(null), l = B("");
		function u() {
			let e = window.location.hash.replace(/^#\/?/, ""), t = e.match(/^run\/(\d+)$/);
			if (t) {
				o.value = "runs", c.value = Number(t[1]);
				return;
			}
			c.value = null;
			let n = e === "new" ? Y.can.manage : a.value.some((t) => t.name === e);
			o.value = n ? e : "runs";
		}
		function d(e) {
			window.history.replaceState(null, "", `#${e}`), u();
		}
		return L(async () => {
			let e = await vn();
			e.ok || (l.value = e.error), u(), window.addEventListener("hashchange", u);
		}), et(() => window.removeEventListener("hashchange", u)), (i, u) => (R(), O(s, null, [M(U(r), { title: e.title }, null, 8, ["title"]), M(U(t), null, {
			default: dn(() => [k("div", _o, [
				M(U(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (R(), O("p", vo, H(l.value), 1)) : D("", !0),
				U(Y).ready ? (R(), O(s, { key: 1 }, [a.value.length > 1 ? (R(), O("nav", yo, [(R(!0), O(s, null, V(a.value, (e) => (R(), O("button", {
					key: e.name,
					type: "button",
					class: I(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, H(e.label), 11, bo))), 128))])) : D("", !0), c.value ? (R(), E(wa, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (R(), E(dr, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (R(), E(go, { key: 3 })) : (R(), E(Un, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? D("", !0) : (R(), O("p", xo, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function Co(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", So);
}
export { Co as default };
