var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: S, camelize: C, capitalize: ee, cloneVNode: te, compatUtils: ne, compile: w, computed: T, createApp: E, createBlock: D, createCommentVNode: O, createElementBlock: k, createElementVNode: A, createHydrationRenderer: re, createPropsRestProxy: ie, createRenderer: ae, createSSRApp: oe, createSlots: se, createStaticVNode: ce, createTextVNode: j, createVNode: M, customRef: N, defineAsyncComponent: le, defineComponent: ue, defineCustomElement: de, defineEmits: fe, defineExpose: pe, defineModel: me, defineOptions: P, defineProps: he, defineSSRCustomElement: ge, defineSlots: _e, devtools: F, effect: ve, effectScope: ye, getCurrentInstance: be, getCurrentScope: xe, getCurrentWatcher: Se, getTransitionRawChildren: Ce, guardReactiveProps: we, h: Te, handleError: Ee, hasInjectionContext: De, hydrate: Oe, hydrateOnIdle: ke, hydrateOnInteraction: Ae, hydrateOnMediaQuery: je, hydrateOnVisible: Me, initCustomFormatter: Ne, initDirectivesForSSR: Pe, inject: Fe, isMemoSame: Ie, isProxy: Le, isReactive: Re, isReadonly: ze, isRef: Be, isRuntimeOnly: Ve, isShallow: He, isVNode: Ue, markRaw: We, mergeDefaults: Ge, mergeModels: Ke, mergeProps: qe, nextTick: Je, nodeOps: Ye, normalizeClass: I, normalizeProps: Xe, normalizeStyle: Ze, onActivated: Qe, onBeforeMount: $e, onBeforeUnmount: et, onBeforeUpdate: tt, onDeactivated: nt, onErrorCaptured: rt, onMounted: L, onRenderTracked: it, onRenderTriggered: at, onScopeDispose: ot, onServerPrefetch: st, onUnmounted: ct, onUpdated: lt, onWatcherCleanup: ut, openBlock: R, patchProp: dt, popScopeId: ft, provide: pt, proxyRefs: mt, pushScopeId: ht, queuePostFlushCb: gt, reactive: z, readonly: _t, ref: B, registerRuntimeCompiler: vt, render: yt, renderList: V, renderSlot: bt, resolveComponent: xt, resolveDirective: St, resolveDynamicComponent: Ct, resolveFilter: wt, resolveTransitionHooks: Tt, setBlockTracking: Et, setDevtoolsHook: Dt, setTransitionHooks: Ot, shallowReactive: kt, shallowReadonly: At, shallowRef: jt, ssrContextKey: Mt, ssrUtils: Nt, stop: Pt, toDisplayString: H, toHandlerKey: Ft, toHandlers: It, toRaw: Lt, toRef: Rt, toRefs: zt, toValue: Bt, transformVNodeArgs: Vt, triggerRef: Ht, unref: U, useAttrs: Ut, useCssModule: Wt, useCssVars: Gt, useHost: Kt, useId: qt, useModel: Jt, useSSRContext: Yt, useShadowRoot: Xt, useSlots: Zt, useTemplateRef: Qt, useTransitionState: $t, vModelCheckbox: W, vModelDynamic: en, vModelRadio: tn, vModelSelect: G, vModelText: K, vShow: nn, version: rn, warn: an, watch: on, watchEffect: sn, watchPostEffect: cn, watchSyncEffect: ln, withAsyncContext: un, withCtx: dn, withDefaults: fn, withDirectives: q, withKeys: pn, withMemo: mn, withModifiers: J, withScopeId: hn } = window.Inventoros.Vue, Y = z({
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
		return on(r, l), L(l), (e, t) => (R(), k("div", null, [
			A("div", Cn, [A("label", wn, [t[4] ||= A("span", null, "Show", -1), q(A("select", {
				"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
				class: "dsp-select"
			}, [...t[3] ||= [
				A("option", { value: "active" }, "Loading and out for delivery", -1),
				A("option", { value: "settled" }, "Settled", -1),
				A("option", { value: "all" }, "All runs", -1)
			]], 512), [[G, r.value]])]), U(Y).can.manage && u() ? (R(), k("button", {
				key: 0,
				type: "button",
				class: "dsp-btn dsp-btn-primary",
				onClick: t[1] ||= (e) => n("new")
			}, " New run ")) : O("", !0)]),
			o.value ? (R(), k("p", Tn, H(o.value), 1)) : O("", !0),
			a.value && (a.value.runs_out || Number(a.value.balance) !== 0) ? (R(), k("div", En, [
				A("div", Dn, [
					t[5] ||= A("span", null, "Out now", -1),
					A("strong", null, H(a.value.runs_out), 1),
					t[6] ||= A("small", null, "run(s) on the road", -1)
				]),
				A("div", On, [
					t[7] ||= A("span", null, "Stops left", -1),
					A("strong", null, H(a.value.stops_left), 1),
					A("small", null, H(a.value.stops_done) + " done", 1)
				]),
				A("div", kn, [
					t[8] ||= A("span", null, "Cash in hand", -1),
					A("strong", null, H(U(Q)(a.value.cash_in_hand)), 1),
					t[9] ||= A("small", null, "collected, not handed in yet", -1)
				]),
				Number(a.value.balance) === 0 ? O("", !0) : (R(), k("div", An, [
					A("span", null, H(U(Y).can.manage ? "Rider balances" : "Your balance"), 1),
					A("strong", { class: I(Number(a.value.balance) > 0 ? "dsp-neg" : "") }, H(U(Q)(Math.abs(Number(a.value.balance)))), 3),
					U(Y).can.manage ? (R(), k("small", jn, H(Number(a.value.balance) > 0 ? "owed to the company" : "owed to riders"), 1)) : (R(), k("small", Mn, H(Number(a.value.balance) > 0 ? "you owe the company" : "the company owes you"), 1))
				]))
			])) : O("", !0),
			U(Y).can.manage && !u() ? (R(), k("div", Nn, [
				t[10] ||= A("h2", null, "Add a rider first", -1),
				t[11] ||= A("p", { class: "dsp-muted" }, "A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.", -1),
				A("button", {
					type: "button",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" },
					onClick: t[2] ||= (e) => n("riders")
				}, "Add riders")
			])) : (R(), k("div", Pn, [c.value ? (R(), k("p", Fn, "Loading...")) : i.value.length ? (R(), k("div", Ln, [A("table", Rn, [t[12] ||= A("thead", null, [A("tr", null, [
				A("th", null, "Run"),
				A("th", null, "Date"),
				A("th", null, "Rider"),
				A("th", null, "Vehicle"),
				A("th", null, "Status"),
				A("th", { class: "dsp-num" }, "Stops"),
				A("th", { class: "dsp-num" }, "Left"),
				A("th", { class: "dsp-num" }, "Cash collected")
			])], -1), A("tbody", null, [(R(!0), k(s, null, V(i.value, (e) => (R(), k("tr", { key: e.id }, [
				A("td", null, [A("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => n("open", e.id)
				}, H(e.number), 9, zn)]),
				A("td", null, H(e.date), 1),
				A("td", null, H(e.rider), 1),
				A("td", null, H(e.vehicle || ""), 1),
				A("td", null, [A("span", { class: I(["dsp-badge", U(bn)[e.status]]) }, H(U(yn)[e.status]), 3)]),
				A("td", Bn, H(e.stops), 1),
				A("td", Vn, H(e.pending), 1),
				A("td", Hn, H(U(Q)(e.collected)), 1)
			]))), 128))])])])) : (R(), k("p", In, H(U(Y).can.manage ? "No runs here yet. Press New run to send orders out." : "No runs are assigned to you right now."), 1))]))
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
		return L(y), (t, n) => (R(), k("form", {
			class: "dsp-card",
			style: { "margin-top": "16px" },
			onSubmit: J(b, ["prevent"])
		}, [
			A("div", Wn, [A("h2", null, H(e.runId ? "Add orders to the run" : "New run"), 1), A("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			e.runId ? O("", !0) : (R(), k("div", Gn, [
				A("label", Kn, [n[7] ||= A("span", null, "Date", -1), q(A("input", {
					"onUpdate:modelValue": n[1] ||= (e) => o.date = e,
					type: "date",
					class: "dsp-input",
					required: ""
				}, null, 512), [[K, o.date]])]),
				A("label", qn, [n[8] ||= A("span", null, "Rider", -1), q(A("select", {
					"onUpdate:modelValue": n[2] ||= (e) => o.rider_id = e,
					class: "dsp-select",
					required: ""
				}, [(R(!0), k(s, null, V(i.value, (e) => (R(), k("option", {
					key: e.id,
					value: e.id
				}, H(e.name), 9, Jn))), 128))], 512), [[G, o.rider_id]])]),
				A("label", Yn, [n[10] ||= A("span", null, "Vehicle (optional)", -1), q(A("select", {
					"onUpdate:modelValue": n[3] ||= (e) => o.vehicle_id = e,
					class: "dsp-select"
				}, [n[9] ||= A("option", { value: null }, "None", -1), (R(!0), k(s, null, V(a.value, (e) => (R(), k("option", {
					key: e.id,
					value: e.id
				}, H(e.name) + H(e.plate ? ` (${e.plate})` : ""), 9, Xn))), 128))], 512), [[G, o.vehicle_id]])]),
				A("label", Zn, [n[11] ||= A("span", null, "Note (optional)", -1), q(A("input", {
					"onUpdate:modelValue": n[4] ||= (e) => o.notes = e,
					type: "text",
					class: "dsp-input",
					maxlength: "500"
				}, null, 512), [[K, o.notes]])])
			])),
			n[19] ||= A("h3", null, "Orders to send", -1),
			f.value ? (R(), k("p", Qn, "Loading...")) : c.value.length ? (R(), k(s, { key: 3 }, [A("label", er, [n[12] ||= A("span", null, "Find an order", -1), q(A("input", {
				"onUpdate:modelValue": n[5] ||= (e) => u.value = e,
				type: "search",
				class: "dsp-input",
				placeholder: "Order number, customer or address"
			}, null, 512), [[K, u.value]])]), A("div", tr, [A("table", nr, [A("thead", null, [A("tr", null, [
				A("th", null, [A("input", {
					type: "checkbox",
					class: "dsp-check",
					checked: _.value,
					"aria-label": "Select all shown orders",
					onChange: v
				}, null, 40, rr)]),
				n[13] ||= A("th", null, "Order", -1),
				n[14] ||= A("th", null, "Customer", -1),
				n[15] ||= A("th", null, "Address", -1),
				n[16] ||= A("th", null, "Status", -1),
				n[17] ||= A("th", { class: "dsp-num" }, "Items", -1),
				n[18] ||= A("th", { class: "dsp-num" }, "To collect", -1)
			])]), A("tbody", null, [(R(!0), k(s, null, V(m.value, (e) => (R(), k("tr", { key: e.id }, [
				A("td", null, [q(A("input", {
					"onUpdate:modelValue": n[6] ||= (e) => l.value = e,
					type: "checkbox",
					class: "dsp-check",
					value: e.id,
					"aria-label": `Select order ${e.number}`
				}, null, 8, ir), [[W, l.value]])]),
				A("td", null, H(e.number), 1),
				A("td", null, [j(H(e.customer), 1), e.phone ? (R(), k("div", ar, H(e.phone), 1)) : O("", !0)]),
				A("td", null, H(e.address || ""), 1),
				A("td", null, H(e.status), 1),
				A("td", or, H(e.items_count), 1),
				A("td", sr, H(U(Q)(e.due)), 1)
			]))), 128))])])])], 64)) : (R(), k("p", $n, " No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not. ")),
			d.value ? (R(), k("p", cr, H(d.value), 1)) : O("", !0),
			A("div", lr, [A("span", null, H(l.value.length) + " selected, " + H(U(Q)(g.value)) + " to collect", 1), A("button", {
				type: "submit",
				class: "dsp-btn dsp-btn-primary",
				disabled: p.value || !l.value.length || !e.runId && !o.rider_id
			}, H(e.runId ? "Add to run" : "Create run"), 9, ur)])
		], 32));
	}
}, fr = ["src"], pr = {
	key: 1,
	class: "dsp-print-only dsp-print-line"
}, mr = {
	__name: "PrintBrand",
	props: { part: {
		type: String,
		default: "top"
	} },
	setup(e) {
		let t = window.Inventoros.Inertia.usePage(), n = T(() => t.props.printBranding ?? {});
		return (t, r) => e.part === "top" && n.value.logo ? (R(), k("img", {
			key: 0,
			src: n.value.logo,
			alt: "",
			class: "dsp-print-only dsp-print-logo"
		}, null, 8, fr)) : e.part === "bottom" && n.value.line ? (R(), k("p", pr, H(n.value.line), 1)) : O("", !0);
	}
}, hr = { class: "dsp-sign" }, gr = {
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
		}), (e, t) => (R(), k("div", hr, [A("canvas", {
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
		}, null, 544), A("button", {
			type: "button",
			class: "dsp-btn dsp-btn-small",
			style: { "margin-top": "6px" },
			onClick: f
		}, "Clear signature")]));
	}
}, _r = { style: { "margin-top": "16px" } }, vr = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, yr = {
	key: 1,
	class: "dsp-message dsp-message-ok dsp-noprint"
}, br = {
	key: 2,
	class: "dsp-muted"
}, xr = {
	class: "dsp-head dsp-noprint",
	style: { "margin-top": "12px" }
}, Sr = { style: {
	margin: "0",
	"font-size": "18px"
} }, Cr = { class: "dsp-row" }, wr = ["disabled"], Tr = ["disabled"], Er = ["disabled"], Dr = ["disabled"], Or = ["disabled", "title"], kr = { class: "dsp-tiles dsp-noprint" }, Ar = { class: "dsp-tile" }, jr = { class: "dsp-tile" }, Mr = { class: "dsp-tile" }, Nr = { class: "dsp-tile" }, Pr = { key: 0 }, Fr = {
	key: 0,
	class: "dsp-tile"
}, Ir = {
	key: 0,
	class: "dsp-neg"
}, Lr = { key: 1 }, Rr = {
	key: 0,
	class: "dsp-muted dsp-noprint",
	style: { "margin-top": "12px" }
}, zr = {
	key: 1,
	class: "dsp-muted",
	style: { "margin-top": "12px" }
}, Br = { class: "dsp-head" }, Vr = { key: 0 }, Hr = { key: 1 }, Ur = {
	key: 2,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, Wr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Gr = { class: "dsp-field" }, Kr = ["value"], qr = { class: "dsp-field" }, Jr = ["value"], Yr = ["disabled"], Xr = { class: "dsp-head" }, Zr = {
	class: "dsp-grid",
	style: { "margin-top": "12px" }
}, Qr = { class: "dsp-field" }, $r = { class: "dsp-field" }, ei = ["required"], ti = {
	key: 0,
	style: { "margin-top": "12px" }
}, ni = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center"
} }, ri = {
	class: "dsp-small",
	style: { "margin-top": "4px" }
}, ii = {
	key: 1,
	class: "dsp-neg",
	style: { "margin-top": "8px" }
}, ai = ["disabled"], oi = {
	class: "dsp-stops dsp-noprint",
	style: { "margin-top": "16px" }
}, si = {
	key: 0,
	class: "dsp-muted"
}, ci = { class: "dsp-stop-top" }, li = ["href"], ui = {
	key: 0,
	class: "dsp-muted"
}, di = {
	key: 1,
	class: "dsp-due"
}, fi = {
	key: 2,
	class: "dsp-contact"
}, pi = ["href"], mi = ["href"], hi = ["href"], gi = ["href"], _i = ["onSubmit"], vi = { class: "dsp-field" }, yi = {
	class: "dsp-row",
	style: { "margin-top": "8px" }
}, bi = ["disabled"], xi = ["onClick"], Si = {
	key: 4,
	class: "dsp-small"
}, Ci = ["onClick"], wi = { class: "dsp-muted dsp-small" }, Ti = {
	key: 5,
	class: "dsp-due"
}, Ei = {
	key: 6,
	class: "dsp-due"
}, Di = {
	key: 7,
	class: "dsp-neg"
}, Oi = {
	key: 8,
	class: "dsp-muted"
}, ki = {
	key: 9,
	class: "dsp-small"
}, Ai = ["onClick"], ji = ["src", "alt"], Mi = {
	key: 11,
	class: "dsp-muted"
}, Ni = {
	key: 12,
	class: "dsp-small"
}, Pi = ["href"], Fi = { class: "dsp-grid" }, Ii = {
	key: 0,
	class: "dsp-field"
}, Li = {
	class: "dsp-row",
	style: {
		gap: "6px",
		"margin-top": "6px"
	}
}, Ri = ["onClick"], zi = {
	key: 1,
	class: "dsp-field"
}, Bi = ["value"], Vi = {
	key: 2,
	class: "dsp-field"
}, Hi = {
	key: 3,
	class: "dsp-field"
}, Ui = { class: "dsp-field" }, Wi = ["required"], Gi = {
	class: "dsp-field",
	style: { "margin-top": "12px" }
}, Ki = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center",
	"margin-top": "12px",
	"min-height": "44px",
	cursor: "pointer"
} }, qi = {
	key: 0,
	style: { "margin-top": "8px" }
}, Ji = {
	class: "dsp-grid",
	style: { "margin-top": "8px" }
}, Yi = ["onUpdate:modelValue", "max"], Xi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Zi = {
	key: 1,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, Qi = { class: "dsp-stop-actions" }, $i = ["disabled"], ea = { class: "dsp-grid" }, ta = { class: "dsp-field" }, na = { class: "dsp-field" }, ra = ["value"], ia = {
	key: 0,
	class: "dsp-field"
}, aa = { class: "dsp-field" }, oa = { class: "dsp-stop-actions" }, sa = ["disabled"], ca = {
	key: 15,
	class: "dsp-stop-actions"
}, la = ["onClick"], ua = ["onClick"], da = ["onClick"], fa = [
	"disabled",
	"aria-label",
	"onClick"
], pa = [
	"disabled",
	"aria-label",
	"onClick"
], ma = {
	key: 16,
	class: "dsp-stop-actions"
}, ha = ["disabled", "onClick"], ga = [
	"disabled",
	"aria-label",
	"onClick"
], _a = [
	"disabled",
	"aria-label",
	"onClick"
], va = {
	key: 17,
	class: "dsp-stop-actions"
}, ya = ["disabled", "onClick"], ba = {
	key: 18,
	class: "dsp-stop-actions"
}, xa = ["disabled", "onClick"], Sa = {
	class: "dsp-card dsp-print dsp-sheet",
	style: { "margin-top": "16px" }
}, Ca = { key: 0 }, wa = {
	class: "dsp-table-wrap",
	style: { "margin-top": "12px" }
}, Ta = { class: "dsp-table" }, Ea = {
	key: 0,
	class: "dsp-small"
}, Da = { class: "dsp-num" }, Oa = { colspan: "5" }, ka = { class: "dsp-num" }, Aa = {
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
			note: "",
			goods_back: !0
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
		}, v = T(() => Y.can.manage), y = T(() => i.value?.status === "out" && (Y.can.manage || Y.can.deliver)), b = T(() => a.value.filter((e) => e.return?.waiting)), x = T(() => Number(m.cash_handed || 0) - Number(i.value?.cash || 0)), S = T(() => Number(i.value?.collected || 0) - Number(i.value?.cash || 0)), C = T(() => i.value?.status === "out" && i.value.pending === i.value.stops), ee = T(() => Y.riders.filter((e) => e.is_active && e.id !== i.value?.rider_id)), te = T(() => Y.vehicles.filter((e) => e.is_active));
		function ne(e) {
			i.value = e.run, a.value = e.stops;
		}
		async function w() {
			let e = await X(`runs/${n.id}`);
			e.ok ? ne(e.data) : o.value = e.error;
		}
		async function E(e, t, n) {
			o.value = "", c.value = "", u.value = !0;
			let r = await Z(e, t);
			return u.value = !1, r.ok ? (ne(r.data), c.value = typeof n == "function" ? n(r.data) : n, !0) : (o.value = r.error, !1);
		}
		async function re() {
			await $(`Send ${i.value.number} out? Its ${i.value.stops} order(s) will be marked shipped.`, { danger: !1 }) && await E(`runs/${n.id}/dispatch`, {}, "The run is out for delivery.");
		}
		async function ie() {
			await $(`Cancel ${i.value.number}? Its orders go back to the waiting list.`) && await E(`runs/${n.id}/cancel`, {}, "Run cancelled.");
		}
		async function ae() {
			await $(`Call ${i.value.number} back? It returns to loading, where you can change its orders or cancel it. The orders stay marked shipped.`, { danger: !1 }) && await E(`runs/${n.id}/recall`, {}, "The run is back in loading.");
		}
		function oe() {
			o.value = "", c.value = "", Object.assign(g, {
				open: !0,
				rider_id: "",
				vehicle_id: i.value.vehicle_id || ""
			});
		}
		async function se() {
			await E(`runs/${n.id}/handover`, {
				rider_id: g.rider_id,
				vehicle_id: g.vehicle_id || null
			}, (e) => e.moved ? `${e.moved.stops} stop(s) moved to new run ${e.moved.number} for ${e.moved.rider}. Settle this run with ${i.value.rider} for the stops already done.` : `The run now belongs to ${i.value.rider}.`) && (g.open = !1);
		}
		async function ce(e) {
			await $(`Take order ${e.order?.number} off this run?`) && await E(`stops/${e.id}/remove`, {}, "Order taken off the run.");
		}
		function N(e, t) {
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
			u.value = !1, t.ok ? (f.stop = null, c.value = "Delivery note saved. It will show on every delivery to this customer.", w()) : o.value = t.error;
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
		function P(e) {
			let t = String(e || "").replace(/\D/g, "");
			return t.length < 9 ? "" : t.startsWith("00") ? t.slice(2) : t.startsWith("0") ? `92${t.slice(1)}` : t;
		}
		let he = (e, t) => `https://wa.me/${P(e)}?text=${encodeURIComponent(t)}`;
		function ge(e) {
			let t = Number(e.order?.due || 0);
			return `Assalam o Alaikum. Your order ${e.order?.number} from ${Y.organization} is on the way with our rider ${i.value.rider}.` + (t > 0 ? ` Amount to pay: ${Q(t)}.` : "");
		}
		function _e(e) {
			let t = [`${Y.organization}: delivery receipt`, `Order ${e.order?.number}, delivered ${String(e.done_at || "").slice(0, 10)}`];
			return (e.order?.items || []).forEach((e) => t.push(`${e.quantity} x ${e.name}`)), e.refused && t.push(`Not taken: ${e.refused}`), t.push(`Received: ${Q(e.collected)}${Number(e.collected) > 0 ? ` (${_[e.method] || e.method})` : ""}`), Number(e.order?.due || 0) > 0 && t.push(`Balance: ${Q(e.order.due)}`), e.received_by && t.push(`Received by: ${e.received_by}`), t.push("Thank you."), t.join("\n");
		}
		async function F(e, t) {
			await E(`stops/${e.id}/move`, { direction: t }, "");
		}
		async function ve() {
			u.value = !0;
			let e = await fe();
			await E(`stops/${d.id}/result`, {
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
		async function ye(e) {
			await E(`stops/${e.id}/reopen`, {}, "The stop is back on the list.");
		}
		function be() {
			o.value = "", c.value = "", Object.assign(m, {
				open: !0,
				cash_handed: String(Number(i.value.cash || 0)),
				note: "",
				goods_back: !0
			});
		}
		async function xe() {
			await E(`runs/${n.id}/settle`, {
				cash_handed: m.cash_handed,
				note: m.note || null,
				goods_back: m.goods_back
			}, "Run settled.") && (m.open = !1, vn());
		}
		function Se(e) {
			o.value = "", c.value = "", d.id = null, Object.assign(h, {
				id: e.id,
				collected: String(Number(e.collected || 0)),
				method: e.method || "cash",
				reference: "",
				note: ""
			});
		}
		async function Ce() {
			await E(`stops/${h.id}/correct`, {
				collected: h.collected === "" ? 0 : h.collected,
				method: h.method,
				reference: h.method === "cash" ? null : h.reference || null,
				note: h.note
			}, "Payment corrected. The order payment was replaced.") && (h.id = null);
		}
		function we() {
			l.value = !1, c.value = "Orders added.", w();
		}
		let Te = () => window.print();
		return L(w), (e, t) => (R(), k("div", _r, [
			A("button", {
				type: "button",
				class: "dsp-link dsp-noprint",
				onClick: t[0] ||= (e) => r("back")
			}, "← All runs"),
			o.value ? (R(), k("p", vr, H(o.value), 1)) : O("", !0),
			c.value ? (R(), k("p", yr, H(c.value), 1)) : O("", !0),
			!i.value && !o.value ? (R(), k("p", br, "Loading...")) : O("", !0),
			i.value ? (R(), k(s, { key: 3 }, [l.value ? (R(), D(dr, {
				key: 0,
				"run-id": i.value.id,
				onSaved: we,
				onCancel: t[1] ||= (e) => l.value = !1
			}, null, 8, ["run-id"])) : (R(), k(s, { key: 1 }, [
				A("div", xr, [A("h2", Sr, [j(H(i.value.number) + " ", 1), A("span", { class: I(["dsp-badge", U(bn)[i.value.status]]) }, H(U(yn)[i.value.status]), 3)]), A("div", Cr, [
					A("button", {
						type: "button",
						class: "dsp-btn",
						onClick: Te
					}, "Print load sheet"),
					v.value && i.value.status === "open" ? (R(), k(s, { key: 0 }, [
						A("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[2] ||= (e) => l.value = !0
						}, "Add orders"),
						A("button", {
							type: "button",
							class: "dsp-btn dsp-btn-danger",
							disabled: u.value,
							onClick: ie
						}, "Cancel run", 8, wr),
						A("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value || !i.value.stops,
							onClick: re
						}, "Send out", 8, Tr)
					], 64)) : O("", !0),
					v.value && i.value.status === "out" && !m.open && !g.open ? (R(), k(s, { key: 1 }, [C.value ? (R(), k("button", {
						key: 0,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: ae
					}, "Call back", 8, Er)) : O("", !0), i.value.pending > 0 ? (R(), k("button", {
						key: 1,
						type: "button",
						class: "dsp-btn",
						disabled: u.value,
						onClick: oe
					}, "Hand over", 8, Dr)) : O("", !0)], 64)) : O("", !0),
					v.value && i.value.status === "out" && !m.open ? (R(), k("button", {
						key: 2,
						type: "button",
						class: "dsp-btn dsp-btn-primary",
						disabled: i.value.pending > 0,
						title: i.value.pending > 0 ? "Mark every stop first" : "",
						onClick: be
					}, " Settle cash ", 8, Or)) : O("", !0)
				])]),
				A("div", kr, [
					A("div", Ar, [
						t[25] ||= A("span", null, "Rider", -1),
						A("strong", null, H(i.value.rider), 1),
						A("small", null, H(i.value.vehicle || "No vehicle") + " · " + H(i.value.date), 1)
					]),
					A("div", jr, [
						t[26] ||= A("span", null, "Stops", -1),
						A("strong", null, H(i.value.stops), 1),
						A("small", null, H(i.value.delivered) + " delivered, " + H(i.value.failed + i.value.returned) + " not, " + H(i.value.pending) + " left", 1)
					]),
					A("div", Mr, [t[27] ||= A("span", null, "Still to collect", -1), A("strong", null, H(U(Q)(i.value.to_collect)), 1)]),
					A("div", Nr, [
						t[28] ||= A("span", null, "Cash collected", -1),
						A("strong", null, H(U(Q)(i.value.cash)), 1),
						S.value > 0 ? (R(), k("small", Pr, "plus " + H(U(Q)(S.value)) + " by bank or cheque", 1)) : O("", !0)
					]),
					i.value.status === "settled" ? (R(), k("div", Fr, [
						t[29] ||= A("span", null, "Cash handed in", -1),
						A("strong", null, H(U(Q)(i.value.cash_handed)), 1),
						Number(i.value.difference) === 0 ? (R(), k("small", Lr, "Matches")) : (R(), k("small", Ir, H(Number(i.value.difference) < 0 ? "Short by" : "Over by") + " " + H(U(Q)(Math.abs(Number(i.value.difference)))), 1))
					])) : O("", !0)
				]),
				i.value.status === "out" && v.value && i.value.pending > 0 ? (R(), k("p", Rr, " Mark all " + H(i.value.pending) + " remaining stop(s) to settle the cash. ", 1)) : O("", !0),
				i.value.settle_note ? (R(), k("p", zr, "Settlement note: " + H(i.value.settle_note), 1)) : O("", !0),
				g.open ? (R(), k("form", {
					key: 2,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: J(se, ["prevent"])
				}, [
					A("div", Br, [A("h2", null, "Hand " + H(i.value.number) + " over to another rider", 1), A("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[3] ||= (e) => g.open = !1
					}, "Cancel")]),
					C.value ? (R(), k("p", Vr, "No stop is marked yet, so the whole run moves to the new rider.")) : (R(), k("p", Hr, H(i.value.rider) + " keeps this run with the " + H(i.value.stops - i.value.pending) + " stop(s) already marked, to settle that cash. The " + H(i.value.pending) + " stop(s) still to deliver move to a new run for the new rider. ", 1)),
					ee.value.length ? O("", !0) : (R(), k("p", Ur, "There is no other active rider. Add one under Riders and vehicles.")),
					A("div", Wr, [A("label", Gr, [t[31] ||= A("span", null, "New rider", -1), q(A("select", {
						"onUpdate:modelValue": t[4] ||= (e) => g.rider_id = e,
						class: "dsp-input",
						required: ""
					}, [t[30] ||= A("option", {
						value: "",
						disabled: ""
					}, "Choose a rider", -1), (R(!0), k(s, null, V(ee.value, (e) => (R(), k("option", {
						key: e.id,
						value: e.id
					}, H(e.name), 9, Kr))), 128))], 512), [[G, g.rider_id]])]), A("label", qr, [t[33] ||= A("span", null, "Vehicle", -1), q(A("select", {
						"onUpdate:modelValue": t[5] ||= (e) => g.vehicle_id = e,
						class: "dsp-input"
					}, [t[32] ||= A("option", { value: "" }, "No vehicle", -1), (R(!0), k(s, null, V(te.value, (e) => (R(), k("option", {
						key: e.id,
						value: e.id
					}, H(e.name) + H(e.plate ? ` (${e.plate})` : ""), 9, Jr))), 128))], 512), [[G, g.vehicle_id]])])]),
					A("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value || !g.rider_id
					}, "Hand over", 8, Yr)
				], 32)) : O("", !0),
				m.open ? (R(), k("form", {
					key: 3,
					class: "dsp-card dsp-noprint",
					style: { "margin-top": "16px" },
					onSubmit: J(xe, ["prevent"])
				}, [
					A("div", Xr, [A("h2", null, "Settle cash for " + H(i.value.number), 1), A("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: t[6] ||= (e) => m.open = !1
					}, "Cancel")]),
					A("p", null, [
						j(" The stops say " + H(i.value.rider) + " collected ", 1),
						A("strong", null, H(U(Q)(i.value.cash)), 1),
						t[34] ||= j(" in cash. ", -1),
						S.value > 0 ? (R(), k(s, { key: 0 }, [j("Another " + H(U(Q)(S.value)) + " was paid by bank transfer or cheque and is not counted here.", 1)], 64)) : O("", !0)
					]),
					A("div", Zr, [A("label", Qr, [t[35] ||= A("span", null, "Cash handed in", -1), q(A("input", {
						"onUpdate:modelValue": t[7] ||= (e) => m.cash_handed = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[K, m.cash_handed]])]), A("label", $r, [A("span", null, "Note" + H(Math.abs(x.value) >= .005 ? " (needed: the cash does not match)" : " (optional)"), 1), q(A("input", {
						"onUpdate:modelValue": t[8] ||= (e) => m.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						required: Math.abs(x.value) >= .005
					}, null, 8, ei), [[K, m.note]])])]),
					b.value.length ? (R(), k("div", ti, [A("label", ni, [q(A("input", {
						"onUpdate:modelValue": t[9] ||= (e) => m.goods_back = e,
						type: "checkbox",
						class: "dsp-check"
					}, null, 512), [[W, m.goods_back]]), t[36] ||= A("span", null, "The goods not taken are back in the warehouse", -1)]), A("p", ri, H(b.value.map((e) => `${e.order?.number}: ${e.refused}`).join("; ")) + ". " + H(m.goods_back ? "They go back into stock and their value comes off what each customer owes." : "The returns stay waiting under Returns. The customers still show the full amount until someone receives them."), 1)])) : O("", !0),
					Math.abs(x.value) >= .005 ? (R(), k("p", ii, H(x.value < 0 ? "Short by" : "Over by") + " " + H(U(Q)(Math.abs(x.value))) + ". " + H(x.value < 0 ? `${i.value.rider} will owe this amount.` : `This amount will be owed to ${i.value.rider}.`) + " It goes on the rider's balance" + H(U(Y).accounts ? " and is posted to Accounts (Employee advances)" : "") + ". ", 1)) : O("", !0),
					A("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: u.value
					}, "Settle run", 8, ai)
				], 32)) : O("", !0),
				A("div", oi, [a.value.length ? O("", !0) : (R(), k("p", si, "This run has no orders.")), (R(!0), k(s, null, V(a.value, (e, n) => (R(), k("div", {
					key: e.id,
					class: "dsp-stop"
				}, [
					A("div", ci, [A("strong", null, H(n + 1) + ". " + H(e.order?.customer || "Order"), 1), A("span", { class: I(["dsp-badge", U(Sn)[e.status]]) }, H(U(xn)[e.status]), 3)]),
					A("p", null, [j(H(e.order?.number), 1), e.order?.phone ? (R(), k(s, { key: 0 }, [t[37] ||= j(" · ", -1), A("a", {
						href: `tel:${e.order.phone}`,
						class: "dsp-link"
					}, H(e.order.phone), 9, li)], 64)) : O("", !0)]),
					e.order?.address ? (R(), k("p", ui, H(e.order.address), 1)) : O("", !0),
					e.order?.delivery_note && f.stop !== e.id ? (R(), k("p", di, " Delivery note: " + H(e.order.delivery_note), 1)) : O("", !0),
					e.order?.address || e.order?.phone ? (R(), k("div", fi, [
						e.order?.phone ? (R(), k("a", {
							key: 0,
							href: `tel:${e.order.phone}`,
							class: "dsp-btn"
						}, "Call", 8, pi)) : O("", !0),
						e.status === "pending" && i.value.status === "out" && P(e.order?.phone) ? (R(), k("a", {
							key: 1,
							href: he(e.order.phone, ge(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn",
							title: "Opens WhatsApp with a ready message: your order is on the way"
						}, "WhatsApp", 8, mi)) : O("", !0),
						e.status === "delivered" && P(e.order?.phone) ? (R(), k("a", {
							key: 2,
							href: he(e.order.phone, _e(e)),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn",
							title: "Opens WhatsApp with the delivery receipt ready to send"
						}, "Send receipt", 8, hi)) : O("", !0),
						e.order?.address ? (R(), k("a", {
							key: 3,
							href: pe(e.order.address),
							target: "_blank",
							rel: "noopener",
							class: "dsp-btn"
						}, "Map", 8, gi)) : O("", !0)
					])) : O("", !0),
					f.stop === e.id ? (R(), k("form", {
						key: 3,
						style: { "margin-top": "10px" },
						onSubmit: J((t) => ue(e), ["prevent"])
					}, [A("label", vi, [A("span", null, "Delivery note for " + H(e.order?.customer) + " (shown on every delivery)", 1), q(A("input", {
						"onUpdate:modelValue": t[10] ||= (e) => f.text = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500",
						placeholder: "Back gate, after 2 pm, ask for Imran"
					}, null, 512), [[K, f.text]])]), A("div", yi, [A("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-small dsp-btn-primary",
						disabled: u.value
					}, "Save note", 8, bi), A("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						onClick: (e) => f.stop = null
					}, "Cancel", 8, xi)])], 40, _i)) : e.order?.customer_id && (v.value || y.value) ? (R(), k("p", Si, [A("button", {
						type: "button",
						class: "dsp-link",
						onClick: (t) => le(e)
					}, H(e.order.delivery_note ? "Change delivery note" : "Add a delivery note for this customer"), 9, Ci)])) : O("", !0),
					A("p", wi, [(R(!0), k(s, null, V(e.order?.items || [], (e, t) => (R(), k(s, { key: t }, [j(H(t ? ", " : "") + H(e.quantity) + " x " + H(e.name), 1)], 64))), 128))]),
					e.status === "pending" ? (R(), k("p", Ti, "To collect: " + H(U(Q)(e.order?.due)), 1)) : e.status === "delivered" ? (R(), k("p", Ei, [j(" Collected: " + H(U(Q)(e.collected)), 1), Number(e.collected) > 0 && e.method !== "cash" ? (R(), k(s, { key: 0 }, [j(" (" + H(_[e.method] || e.method) + ")", 1)], 64)) : O("", !0)])) : O("", !0),
					e.refused ? (R(), k("p", Di, [j(" Not taken: " + H(e.refused) + ". ", 1), e.return?.waiting ? (R(), k(s, { key: 0 }, [j("Worth " + H(U(Q)(e.return.value)) + ": it comes off what the customer owes when the goods are back (return " + H(e.return.number) + ").", 1)], 64)) : e.return?.rejected ? (R(), k(s, { key: 1 }, [j("Return " + H(e.return.number) + " was rejected: the customer still owes for these goods.", 1)], 64)) : e.return ? (R(), k(s, { key: 2 }, [j("Back in stock. " + H(U(Q)(e.return.value)) + " taken off what the customer owes (return " + H(e.return.number) + ").", 1)], 64)) : O("", !0)])) : O("", !0),
					e.received_by ? (R(), k("p", Oi, "Received by: " + H(e.received_by), 1)) : O("", !0),
					e.signed ? (R(), k("p", ki, [A("button", {
						type: "button",
						class: "dsp-link",
						onClick: (t) => de(e)
					}, H(p[e.id] ? "Hide signature" : "Show signature"), 9, Ai)])) : O("", !0),
					p[e.id] ? (R(), k("img", {
						key: 10,
						src: p[e.id],
						alt: `Signature of ${e.received_by || "the receiver"}`,
						class: "dsp-sign-image"
					}, null, 8, ji)) : O("", !0),
					e.note ? (R(), k("p", Mi, "Note: " + H(e.note), 1)) : O("", !0),
					e.lat !== null && e.lat !== void 0 ? (R(), k("p", Ni, [A("a", {
						href: me(e),
						target: "_blank",
						rel: "noopener",
						class: "dsp-link"
					}, "Where it was marked", 8, Pi)])) : O("", !0),
					d.id === e.id ? (R(), k("form", {
						key: 13,
						style: { "margin-top": "12px" },
						onSubmit: J(ve, ["prevent"])
					}, [
						A("div", Fi, [
							d.status === "delivered" ? (R(), k("label", Ii, [
								t[38] ||= A("span", null, "Amount collected", -1),
								q(A("input", {
									"onUpdate:modelValue": t[11] ||= (e) => d.collected = e,
									type: "number",
									min: "0",
									step: "0.01",
									inputmode: "decimal",
									class: "dsp-input dsp-num"
								}, null, 512), [[K, d.collected]]),
								A("span", Li, [A("button", {
									type: "button",
									class: "dsp-btn dsp-btn-small",
									onClick: (t) => d.collected = String(Number(e.order?.due || 0))
								}, "Full amount", 8, Ri), A("button", {
									type: "button",
									class: "dsp-btn dsp-btn-small",
									onClick: t[12] ||= (e) => d.collected = "0"
								}, "Nothing now")])
							])) : O("", !0),
							d.status === "delivered" ? (R(), k("label", zi, [t[39] ||= A("span", null, "Paid by", -1), q(A("select", {
								"onUpdate:modelValue": t[13] ||= (e) => d.method = e,
								class: "dsp-input"
							}, [(R(), k(s, null, V(_, (e, t) => A("option", {
								key: t,
								value: t
							}, H(e), 9, Bi)), 64))], 512), [[G, d.method]])])) : O("", !0),
							d.status === "delivered" && d.method !== "cash" ? (R(), k("label", Vi, [A("span", null, H(d.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), q(A("input", {
								"onUpdate:modelValue": t[14] ||= (e) => d.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[K, d.reference]])])) : O("", !0),
							d.status === "delivered" ? (R(), k("label", Hi, [t[40] ||= A("span", null, "Received by (name, optional)", -1), q(A("input", {
								"onUpdate:modelValue": t[15] ||= (e) => d.received_by = e,
								type: "text",
								class: "dsp-input",
								maxlength: "120",
								autocomplete: "off"
							}, null, 512), [[K, d.received_by]])])) : O("", !0),
							A("label", Ui, [A("span", null, H(d.status === "delivered" ? "Note (optional)" : "Why was it not delivered?"), 1), q(A("input", {
								"onUpdate:modelValue": t[16] ||= (e) => d.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: d.status !== "delivered"
							}, null, 8, Wi), [[K, d.note]])])
						]),
						d.status === "delivered" ? (R(), k(s, { key: 0 }, [
							A("div", Gi, [t[41] ||= A("span", null, "Receiver's signature (optional)", -1), M(gr, {
								modelValue: d.signature,
								"onUpdate:modelValue": t[17] ||= (e) => d.signature = e
							}, null, 8, ["modelValue"])]),
							A("label", Ki, [q(A("input", {
								"onUpdate:modelValue": t[18] ||= (e) => d.partial = e,
								type: "checkbox",
								class: "dsp-check"
							}, null, 512), [[W, d.partial]]), t[42] ||= A("span", null, "The customer did not take everything", -1)]),
							d.partial ? (R(), k("div", qi, [t[43] ||= A("p", { class: "dsp-muted dsp-small" }, "How many of each were NOT taken? Change the amount collected to what was really paid.", -1), A("div", Ji, [(R(!0), k(s, null, V(e.order?.items || [], (e) => (R(), k("label", {
								key: e.id,
								class: "dsp-field"
							}, [A("span", null, H(e.name) + " (of " + H(e.quantity) + ")", 1), q(A("input", {
								"onUpdate:modelValue": (t) => d.refused[e.id] = t,
								type: "number",
								min: "0",
								max: e.quantity,
								step: "1",
								inputmode: "numeric",
								class: "dsp-input dsp-num",
								placeholder: "0"
							}, null, 8, Yi), [[K, d.refused[e.id]]])]))), 128))])])) : O("", !0),
							d.method === "cash" ? O("", !0) : (R(), k("p", Xi, " This amount is recorded on the order but is not counted in the cash you hand in. "))
						], 64)) : O("", !0),
						d.status === "returned" ? (R(), k("p", Zi, " The goods came back. Record the return under Returns so the stock goes back on the shelf. ")) : O("", !0),
						A("div", Qi, [A("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, H(d.status === "delivered" ? "Confirm delivered" : d.status === "failed" ? "Confirm not delivered" : "Confirm returned"), 9, $i), A("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[19] ||= (e) => d.id = null
						}, "Back")])
					], 32)) : h.id === e.id ? (R(), k("form", {
						key: 14,
						style: { "margin-top": "12px" },
						onSubmit: J(Ce, ["prevent"])
					}, [
						A("div", ea, [
							A("label", ta, [t[44] ||= A("span", null, "Amount really collected", -1), q(A("input", {
								"onUpdate:modelValue": t[20] ||= (e) => h.collected = e,
								type: "number",
								min: "0",
								step: "0.01",
								inputmode: "decimal",
								class: "dsp-input dsp-num",
								required: ""
							}, null, 512), [[K, h.collected]])]),
							A("label", na, [t[45] ||= A("span", null, "Paid by", -1), q(A("select", {
								"onUpdate:modelValue": t[21] ||= (e) => h.method = e,
								class: "dsp-input"
							}, [(R(), k(s, null, V(_, (e, t) => A("option", {
								key: t,
								value: t
							}, H(e), 9, ra)), 64))], 512), [[G, h.method]])]),
							h.method === "cash" ? O("", !0) : (R(), k("label", ia, [A("span", null, H(h.method === "cheque" ? "Cheque number" : "Transfer reference") + " (optional)", 1), q(A("input", {
								"onUpdate:modelValue": t[22] ||= (e) => h.reference = e,
								type: "text",
								class: "dsp-input",
								maxlength: "100"
							}, null, 512), [[K, h.reference]])])),
							A("label", aa, [t[46] ||= A("span", null, "Why is it being corrected?", -1), q(A("input", {
								"onUpdate:modelValue": t[23] ||= (e) => h.note = e,
								type: "text",
								class: "dsp-input",
								maxlength: "500",
								required: ""
							}, null, 512), [[K, h.note]])])
						]),
						t[47] ||= A("p", {
							class: "dsp-muted dsp-small",
							style: { "margin-top": "8px" }
						}, " The payment recorded on the order is voided and the right amount is recorded in its place. ", -1),
						A("div", oa, [A("button", {
							type: "submit",
							class: "dsp-btn dsp-btn-primary",
							disabled: u.value
						}, "Save correction", 8, sa), A("button", {
							type: "button",
							class: "dsp-btn",
							onClick: t[24] ||= (e) => h.id = null
						}, "Back")])
					], 32)) : e.status === "pending" && y.value ? (R(), k("div", ca, [
						A("button", {
							type: "button",
							class: "dsp-btn dsp-btn-primary",
							onClick: (t) => N(e, "delivered")
						}, "Delivered", 8, la),
						A("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => N(e, "failed")
						}, "Not delivered", 8, ua),
						A("button", {
							type: "button",
							class: "dsp-btn",
							onClick: (t) => N(e, "returned")
						}, "Returned", 8, da),
						n > 0 ? (R(), k("button", {
							key: 0,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} up`,
							title: "Move up",
							onClick: (t) => F(e, "up")
						}, "↑", 8, fa)) : O("", !0),
						n < a.value.length - 1 ? (R(), k("button", {
							key: 1,
							type: "button",
							class: "dsp-btn",
							style: { flex: "0 0 44px" },
							disabled: u.value,
							"aria-label": `Move ${e.order?.customer || "stop"} down`,
							title: "Move down",
							onClick: (t) => F(e, "down")
						}, "↓", 8, pa)) : O("", !0)
					])) : v.value && i.value.status === "open" ? (R(), k("div", ma, [
						A("button", {
							type: "button",
							class: "dsp-btn dsp-btn-small",
							style: {
								flex: "0 0 auto",
								height: "30px"
							},
							disabled: u.value,
							onClick: (t) => ce(e)
						}, "Take off the run", 8, ha),
						n > 0 ? (R(), k("button", {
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
						}, "↑", 8, ga)) : O("", !0),
						n < a.value.length - 1 ? (R(), k("button", {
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
						}, "↓", 8, _a)) : O("", !0)
					])) : v.value && i.value.status === "out" && e.status === "delivered" ? (R(), k("div", va, [A("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => Se(e)
					}, "Wrong amount or method: correct it", 8, ya)])) : v.value && i.value.status === "out" && ["failed", "returned"].includes(e.status) ? (R(), k("div", ba, [A("button", {
						type: "button",
						class: "dsp-btn dsp-btn-small",
						style: {
							flex: "0 0 auto",
							height: "30px"
						},
						disabled: u.value,
						onClick: (t) => ye(e)
					}, "Marked by mistake: put back", 8, xa)])) : O("", !0)
				]))), 128))]),
				A("div", Sa, [
					M(mr),
					A("h2", null, "Load sheet " + H(i.value.number), 1),
					A("p", null, [j(H(U(Y).organization) + " · " + H(i.value.date) + " · Rider: " + H(i.value.rider), 1), i.value.vehicle ? (R(), k(s, { key: 0 }, [j(" · Vehicle: " + H(i.value.vehicle), 1)], 64)) : O("", !0)]),
					i.value.notes ? (R(), k("p", Ca, "Note: " + H(i.value.notes), 1)) : O("", !0),
					A("div", wa, [A("table", Ta, [
						t[50] ||= A("thead", null, [A("tr", null, [
							A("th", null, "#"),
							A("th", null, "Order"),
							A("th", null, "Customer"),
							A("th", null, "Address"),
							A("th", null, "Items"),
							A("th", { class: "dsp-num" }, "To collect"),
							A("th", null, "Received by (sign)")
						])], -1),
						A("tbody", null, [(R(!0), k(s, null, V(a.value, (e, n) => (R(), k("tr", { key: e.id }, [
							A("td", null, H(n + 1), 1),
							A("td", null, H(e.order?.number), 1),
							A("td", null, [j(H(e.order?.customer), 1), e.order?.phone ? (R(), k("div", Ea, H(e.order.phone), 1)) : O("", !0)]),
							A("td", null, H(e.order?.address || ""), 1),
							A("td", null, [(R(!0), k(s, null, V(e.order?.items || [], (e, t) => (R(), k("div", { key: t }, H(e.quantity) + " x " + H(e.name), 1))), 128))]),
							A("td", Da, H(U(Q)(e.status === "delivered" ? e.collected : e.order?.due)), 1),
							t[48] ||= A("td", { style: { "min-width": "120px" } }, null, -1)
						]))), 128))]),
						A("tfoot", null, [A("tr", null, [
							A("td", Oa, H(a.value.length) + " order(s)", 1),
							A("td", ka, H(U(Q)(Number(i.value.to_collect) + Number(i.value.collected))), 1),
							t[49] ||= A("td", null, null, -1)
						])])
					])]),
					t[51] ||= A("div", { class: "dsp-sheet-foot" }, [
						A("span", null, "Loaded by"),
						A("span", null, "Rider"),
						A("span", null, "Cash received by")
					], -1),
					M(mr, { part: "bottom" })
				])
			], 64))], 64)) : O("", !0)
		]));
	}
}, ja = { style: { "margin-top": "16px" } }, Ma = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, Na = {
	key: 1,
	class: "dsp-message dsp-message-ok"
}, Pa = { class: "dsp-head" }, Fa = { class: "dsp-grid" }, Ia = { class: "dsp-field" }, La = { class: "dsp-field" }, Ra = { class: "dsp-field" }, za = ["value"], Ba = { class: "dsp-field" }, Va = { class: "dsp-head" }, Ha = { class: "dsp-grid" }, Ua = { class: "dsp-field" }, Wa = { class: "dsp-field" }, Ga = { class: "dsp-field" }, Ka = {
	key: 4,
	class: "dsp-card",
	style: { "margin-bottom": "16px" }
}, qa = { class: "dsp-head" }, Ja = {
	key: 0,
	class: "dsp-neg"
}, Ya = { key: 1 }, Xa = {
	key: 2,
	class: "dsp-muted"
}, Za = { class: "dsp-grid" }, Qa = { class: "dsp-field" }, $a = { class: "dsp-field" }, eo = {
	key: 0,
	class: "dsp-muted dsp-small",
	style: { "margin-top": "8px" }
}, to = ["disabled"], no = {
	key: 4,
	class: "dsp-table-wrap",
	style: { "margin-top": "16px" }
}, ro = { class: "dsp-table" }, io = { class: "dsp-num" }, ao = { class: "dsp-num" }, oo = { class: "dsp-two" }, so = { class: "dsp-card" }, co = { class: "dsp-head" }, lo = {
	key: 0,
	class: "dsp-muted"
}, uo = {
	key: 1,
	class: "dsp-table-wrap"
}, fo = { class: "dsp-table" }, po = { class: "dsp-num" }, mo = ["onClick"], ho = ["onClick"], go = {
	class: "dsp-card",
	style: { "margin-top": "0" }
}, _o = { class: "dsp-head" }, vo = {
	key: 0,
	class: "dsp-muted"
}, yo = {
	key: 1,
	class: "dsp-table-wrap"
}, bo = { class: "dsp-table" }, xo = ["onClick"], So = {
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
		return (e, v) => (R(), k("div", ja, [
			t.value ? (R(), k("p", Ma, H(t.value), 1)) : O("", !0),
			n.value ? (R(), k("p", Na, H(n.value), 1)) : O("", !0),
			r.open ? (R(), k("form", {
				key: 2,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: J(h, ["prevent"])
			}, [
				A("div", Pa, [A("h2", null, H(r.id ? "Edit rider" : "New rider"), 1), A("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[0] ||= (e) => r.open = !1
				}, "Cancel")]),
				A("div", Fa, [
					A("label", Ia, [v[14] ||= A("span", null, "Name", -1), q(A("input", {
						"onUpdate:modelValue": v[1] ||= (e) => r.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[K, r.name]])]),
					A("label", La, [v[15] ||= A("span", null, "Phone (optional)", -1), q(A("input", {
						"onUpdate:modelValue": v[2] ||= (e) => r.phone = e,
						type: "tel",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[K, r.phone]])]),
					A("label", Ra, [v[17] ||= A("span", null, "Signs in as (optional)", -1), q(A("select", {
						"onUpdate:modelValue": v[3] ||= (e) => r.user_id = e,
						class: "dsp-select"
					}, [v[16] ||= A("option", { value: null }, "No login: the office marks the stops", -1), (R(!0), k(s, null, V(U(Y).users, (e) => (R(), k("option", {
						key: e.id,
						value: e.id
					}, H(e.name), 9, za))), 128))], 512), [[G, r.user_id]])]),
					A("label", Ba, [v[19] ||= A("span", null, "Status", -1), q(A("select", {
						"onUpdate:modelValue": v[4] ||= (e) => r.is_active = e,
						class: "dsp-select"
					}, [...v[18] ||= [A("option", { value: !0 }, "Active", -1), A("option", { value: !1 }, "Not active", -1)]], 512), [[G, r.is_active]])])
				]),
				v[20] ||= A("p", {
					class: "dsp-muted dsp-small",
					style: { "margin-top": "8px" }
				}, " To let a rider mark deliveries on their phone, create a user for them with the Rider role, then pick that user here. ", -1),
				v[21] ||= A("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save rider", -1)
			], 32)) : O("", !0),
			i.open ? (R(), k("form", {
				key: 3,
				class: "dsp-card",
				style: { "margin-bottom": "16px" },
				onSubmit: J(g, ["prevent"])
			}, [
				A("div", Va, [A("h2", null, H(i.id ? "Edit vehicle" : "New vehicle"), 1), A("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[5] ||= (e) => i.open = !1
				}, "Cancel")]),
				A("div", Ha, [
					A("label", Ua, [v[22] ||= A("span", null, "Name", -1), q(A("input", {
						"onUpdate:modelValue": v[6] ||= (e) => i.name = e,
						type: "text",
						class: "dsp-input",
						maxlength: "120",
						placeholder: "Loader rickshaw, van, bike",
						required: ""
					}, null, 512), [[K, i.name]])]),
					A("label", Wa, [v[23] ||= A("span", null, "Number plate (optional)", -1), q(A("input", {
						"onUpdate:modelValue": v[7] ||= (e) => i.plate = e,
						type: "text",
						class: "dsp-input",
						maxlength: "40"
					}, null, 512), [[K, i.plate]])]),
					A("label", Ga, [v[25] ||= A("span", null, "Status", -1), q(A("select", {
						"onUpdate:modelValue": v[8] ||= (e) => i.is_active = e,
						class: "dsp-select"
					}, [...v[24] ||= [A("option", { value: !0 }, "Active", -1), A("option", { value: !1 }, "Not active", -1)]], 512), [[G, i.is_active]])])
				]),
				v[26] ||= A("button", {
					type: "submit",
					class: "dsp-btn dsp-btn-primary",
					style: { "margin-top": "12px" }
				}, "Save vehicle", -1)
			], 32)) : O("", !0),
			a.open && o.value ? (R(), k("div", Ka, [
				A("div", qa, [A("h2", null, "Balance of " + H(o.value.name), 1), A("button", {
					type: "button",
					class: "dsp-btn dsp-btn-small",
					onClick: v[9] ||= (e) => a.open = !1
				}, "Close")]),
				f(o.value) ? (R(), k("p", Ja, H(o.value.name) + " owes " + H(U(Q)(o.value.balance)) + ".", 1)) : p(o.value) ? (R(), k("p", Ya, H(o.value.name) + " is owed " + H(U(Q)(Math.abs(Number(o.value.balance)))) + ".", 1)) : (R(), k("p", Xa, "Nothing is owed either way.")),
				f(o.value) || p(o.value) ? (R(), k("form", {
					key: 3,
					style: { "margin-top": "12px" },
					onSubmit: J(d, ["prevent"])
				}, [
					A("div", Za, [A("label", Qa, [A("span", null, H(f(o.value) ? "Cash the rider pays back now" : "Cash paid to the rider now"), 1), q(A("input", {
						"onUpdate:modelValue": v[10] ||= (e) => a.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "dsp-input dsp-num",
						required: ""
					}, null, 512), [[K, a.amount]])]), A("label", $a, [v[27] ||= A("span", null, "Note (optional)", -1), q(A("input", {
						"onUpdate:modelValue": v[11] ||= (e) => a.note = e,
						type: "text",
						class: "dsp-input",
						maxlength: "500"
					}, null, 512), [[K, a.note]])])]),
					U(Y).accounts ? (R(), k("p", eo, "Posted to Accounts: Cash in hand and Employee advances.")) : O("", !0),
					A("button", {
						type: "submit",
						class: "dsp-btn dsp-btn-primary",
						style: { "margin-top": "12px" },
						disabled: a.busy
					}, H(f(o.value) ? "Record cash received" : "Record cash paid"), 9, to)
				], 32)) : O("", !0),
				a.entries.length ? (R(), k("div", no, [A("table", ro, [v[28] ||= A("thead", null, [A("tr", null, [
					A("th", null, "Date"),
					A("th", null, "What"),
					A("th", null, "Run"),
					A("th", null, "Note"),
					A("th", { class: "dsp-num" }, "Rider owes"),
					A("th", { class: "dsp-num" }, "Rider is owed")
				])], -1), A("tbody", null, [(R(!0), k(s, null, V(a.entries, (e) => (R(), k("tr", { key: e.id }, [
					A("td", null, H(e.date), 1),
					A("td", null, H(c[e.kind] || e.kind), 1),
					A("td", null, H(e.run || ""), 1),
					A("td", null, H(e.note || ""), 1),
					A("td", io, H(Number(e.amount) > 0 ? U(Q)(e.amount) : ""), 1),
					A("td", ao, H(Number(e.amount) < 0 ? U(Q)(Math.abs(Number(e.amount))) : ""), 1)
				]))), 128))])])])) : O("", !0)
			])) : O("", !0),
			A("div", oo, [A("div", so, [A("div", co, [v[29] ||= A("h2", null, "Riders", -1), A("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[12] ||= (e) => l()
			}, "Add rider")]), U(Y).riders.length ? (R(), k("div", uo, [A("table", fo, [v[30] ||= A("thead", null, [A("tr", null, [
				A("th", null, "Name"),
				A("th", null, "Phone"),
				A("th", null, "Signs in as"),
				A("th", null, "Status"),
				A("th", { class: "dsp-num" }, "Balance"),
				A("th")
			])], -1), A("tbody", null, [(R(!0), k(s, null, V(U(Y).riders, (e) => (R(), k("tr", { key: e.id }, [
				A("td", null, H(e.name), 1),
				A("td", null, H(e.phone || ""), 1),
				A("td", null, H(e.user_id ? _(e.user_id) : ""), 1),
				A("td", null, [A("span", { class: I(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, H(e.is_active ? "Active" : "Not active"), 3)]),
				A("td", po, [A("button", {
					type: "button",
					class: I(["dsp-link", { "dsp-neg": f(e) }]),
					onClick: (t) => u(e)
				}, H(f(e) ? `Owes ${U(Q)(e.balance)}` : p(e) ? `Owed ${U(Q)(Math.abs(Number(e.balance)))}` : "Nothing owed"), 11, mo)]),
				A("td", null, [A("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => l(e)
				}, "Edit", 8, ho)])
			]))), 128))])])])) : (R(), k("p", lo, "No riders yet."))]), A("div", go, [A("div", _o, [v[31] ||= A("h2", null, "Vehicles", -1), A("button", {
				type: "button",
				class: "dsp-btn dsp-btn-small dsp-btn-primary",
				onClick: v[13] ||= (e) => m()
			}, "Add vehicle")]), U(Y).vehicles.length ? (R(), k("div", yo, [A("table", bo, [v[32] ||= A("thead", null, [A("tr", null, [
				A("th", null, "Name"),
				A("th", null, "Number plate"),
				A("th", null, "Status"),
				A("th")
			])], -1), A("tbody", null, [(R(!0), k(s, null, V(U(Y).vehicles, (e) => (R(), k("tr", { key: e.id }, [
				A("td", null, H(e.name), 1),
				A("td", null, H(e.plate || ""), 1),
				A("td", null, [A("span", { class: I(["dsp-badge", e.is_active ? "dsp-badge-good" : ""]) }, H(e.is_active ? "Active" : "Not active"), 3)]),
				A("td", null, [A("button", {
					type: "button",
					class: "dsp-link",
					onClick: (t) => m(e)
				}, "Edit", 8, xo)])
			]))), 128))])])])) : (R(), k("p", vo, "No vehicles yet. A run can go out without one."))])])
		]));
	}
}, Co = { class: "dsp" }, wo = {
	key: 0,
	class: "dsp-message dsp-message-bad"
}, To = {
	key: 0,
	class: "dsp-nav dsp-noprint",
	"aria-label": "Dispatch sections"
}, Eo = ["aria-current", "onClick"], Do = {
	key: 2,
	class: "dsp-muted"
}, Oo = {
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
		}), et(() => window.removeEventListener("hashchange", u)), (i, u) => (R(), k(s, null, [M(U(r), { title: e.title }, null, 8, ["title"]), M(U(t), null, {
			default: dn(() => [A("div", Co, [
				M(U(n), {
					title: "Dispatch",
					description: "Send orders out with your own riders, collect cash on delivery and settle it when they return."
				}),
				l.value ? (R(), k("p", wo, H(l.value), 1)) : O("", !0),
				U(Y).ready ? (R(), k(s, { key: 1 }, [a.value.length > 1 ? (R(), k("nav", To, [(R(!0), k(s, null, V(a.value, (e) => (R(), k("button", {
					key: e.name,
					type: "button",
					class: I(["dsp-tab", { "dsp-tab-on": o.value === e.name || e.name === "runs" && o.value === "new" }]),
					"aria-current": o.value === e.name ? "page" : void 0,
					onClick: (t) => d(e.name)
				}, H(e.label), 11, Eo))), 128))])) : O("", !0), c.value ? (R(), D(Aa, {
					id: c.value,
					key: c.value,
					onBack: u[0] ||= (e) => d("runs")
				}, null, 8, ["id"])) : o.value === "new" ? (R(), D(dr, {
					key: 2,
					onSaved: u[1] ||= (e) => d(`run/${e}`),
					onCancel: u[2] ||= (e) => d("runs"),
					onRiders: u[3] ||= (e) => d("riders")
				})) : o.value === "riders" ? (R(), D(So, { key: 3 })) : (R(), D(Un, {
					key: 4,
					onOpen: u[4] ||= (e) => d(`run/${e}`),
					onNew: u[5] ||= (e) => d("new"),
					onRiders: u[6] ||= (e) => d("riders")
				}))], 64)) : l.value ? O("", !0) : (R(), k("p", Do, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/dispatch/ui/src/main.js
function ko(e) {
	e.i18n.addMessages("en", { title: "Dispatch" }), e.registerPage("Dispatch", Oo);
}
export { ko as default };
