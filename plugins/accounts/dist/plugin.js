var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: S, camelize: C, capitalize: ee, cloneVNode: te, compatUtils: ne, compile: re, computed: w, createApp: ie, createBlock: T, createCommentVNode: E, createElementBlock: D, createElementVNode: O, createHydrationRenderer: ae, createPropsRestProxy: oe, createRenderer: se, createSSRApp: ce, createSlots: le, createStaticVNode: ue, createTextVNode: k, createVNode: A, customRef: de, defineAsyncComponent: fe, defineComponent: pe, defineCustomElement: me, defineEmits: he, defineExpose: ge, defineModel: _e, defineOptions: ve, defineProps: ye, defineSSRCustomElement: be, defineSlots: xe, devtools: Se, effect: Ce, effectScope: we, getCurrentInstance: Te, getCurrentScope: Ee, getCurrentWatcher: De, getTransitionRawChildren: Oe, guardReactiveProps: ke, h: Ae, handleError: je, hasInjectionContext: Me, hydrate: Ne, hydrateOnIdle: Pe, hydrateOnInteraction: Fe, hydrateOnMediaQuery: Ie, hydrateOnVisible: Le, initCustomFormatter: Re, initDirectivesForSSR: ze, inject: Be, isMemoSame: Ve, isProxy: He, isReactive: Ue, isReadonly: We, isRef: Ge, isRuntimeOnly: Ke, isShallow: qe, isVNode: Je, markRaw: Ye, mergeDefaults: Xe, mergeModels: Ze, mergeProps: Qe, nextTick: $e, nodeOps: et, normalizeClass: j, normalizeProps: tt, normalizeStyle: nt, onActivated: rt, onBeforeMount: it, onBeforeUnmount: at, onBeforeUpdate: ot, onDeactivated: st, onErrorCaptured: ct, onMounted: M, onRenderTracked: lt, onRenderTriggered: ut, onScopeDispose: dt, onServerPrefetch: ft, onUnmounted: pt, onUpdated: mt, onWatcherCleanup: ht, openBlock: N, patchProp: gt, popScopeId: _t, provide: vt, proxyRefs: yt, pushScopeId: bt, queuePostFlushCb: xt, reactive: P, readonly: St, ref: F, registerRuntimeCompiler: Ct, render: wt, renderList: I, renderSlot: Tt, resolveComponent: Et, resolveDirective: Dt, resolveDynamicComponent: Ot, resolveFilter: kt, resolveTransitionHooks: At, setBlockTracking: jt, setDevtoolsHook: Mt, setTransitionHooks: Nt, shallowReactive: Pt, shallowReadonly: Ft, shallowRef: It, ssrContextKey: Lt, ssrUtils: Rt, stop: zt, toDisplayString: L, toHandlerKey: Bt, toHandlers: Vt, toRaw: Ht, toRef: Ut, toRefs: Wt, toValue: Gt, transformVNodeArgs: Kt, triggerRef: qt, unref: R, useAttrs: Jt, useCssModule: Yt, useCssVars: Xt, useHost: Zt, useId: Qt, useModel: $t, useSSRContext: en, useShadowRoot: tn, useSlots: nn, useTemplateRef: rn, useTransitionState: an, vModelCheckbox: z, vModelDynamic: on, vModelRadio: sn, vModelSelect: B, vModelText: V, vShow: cn, version: ln, warn: un, watch: H, watchEffect: dn, watchPostEffect: fn, watchSyncEffect: pn, withAsyncContext: mn, withCtx: hn, withDefaults: gn, withDirectives: U, withKeys: _n, withMemo: vn, withModifiers: W, withScopeId: yn } = window.Inventoros.Vue, G = P({
	dataUrl: "",
	actionUrl: "",
	currency: "USD",
	organization: "",
	accounts: [],
	settings: {},
	can: {
		post: !1,
		manage: !1,
		stock: !1
	},
	today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
	ready: !1,
	openVoucher: null,
	openReport: null,
	voucherChanged: 0
}), bn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function xn(e, t, n) {
	try {
		let r = bn(), i = await fetch(t, {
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
function K(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return xn("GET", `${G.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function q(e, t = {}) {
	return xn("POST", `${G.actionUrl}/${e}`, t);
}
async function Sn() {
	let e = await K("boot");
	return e.ok && (G.accounts = e.data.accounts, G.settings = e.data.settings, G.can = e.data.can, G.today = e.data.today, G.ready = !0), e;
}
function J(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: G.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
function Y(e) {
	let t = Number(e || 0);
	return Math.abs(t) < .005 ? "" : new Intl.NumberFormat(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(t);
}
function X(e) {
	return e ? `${e.code} ${e.name}` : "";
}
function Z(e) {
	return G.accounts.filter((t) => t.is_active && e(t));
}
var Cn = {
	journal: "Journal voucher",
	cash_payment: "Cash payment",
	cash_receipt: "Cash received",
	bank_payment: "Bank payment",
	bank_receipt: "Bank received",
	expense: "Expense",
	sales: "Sale",
	receipt: "Customer payment",
	refund: "Customer refund",
	purchase: "Purchase",
	sales_return: "Sales return",
	purchase_return: "Purchase return",
	stock: "Stock adjustment",
	opening: "Opening balance",
	depreciation: "Depreciation",
	asset: "Asset purchase",
	disposal: "Asset disposal",
	salary: "Salary"
}, Q = (e) => Cn[e] || e;
function wn(e) {
	return `${(e || G.today).slice(0, 7)}-01`;
}
function $(e, t) {
	if (!e) return;
	let n = [];
	e.querySelectorAll("tr").forEach((e) => {
		let t = [];
		e.querySelectorAll("th,td").forEach((e) => {
			let n = (e.innerText || "").replace(/\s+/g, " ").trim();
			t.push(`"${n.replace(/"/g, "\"\"")}"`);
		}), n.push(t.join(","));
	});
	let r = new Blob([`﻿${n.join("\r\n")}`], { type: "text/csv;charset=utf-8" }), i = document.createElement("a");
	i.href = URL.createObjectURL(r), i.download = `${t}.csv`, document.body.appendChild(i), i.click(), i.remove(), URL.revokeObjectURL(i.href);
}
// plugins/accounts/ui/src/views/Dashboard.vue
var Tn = {
	key: 0,
	class: "acc-message acc-message-bad"
}, En = {
	key: 1,
	class: "acc-muted"
}, Dn = { class: "acc-tiles" }, On = { class: "acc-tile" }, kn = { class: "acc-tile" }, An = { class: "acc-tile" }, jn = { class: "acc-tile" }, Mn = { class: "acc-tile" }, Nn = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Pn = { class: "acc-card" }, Fn = { class: "acc-tiles" }, In = { class: "acc-tile" }, Ln = { class: "acc-tile" }, Rn = { class: "acc-tile" }, zn = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Bn = { class: "acc-card" }, Vn = {
	class: "acc-bars",
	role: "img",
	"aria-label": "Income and expenses for the last six months"
}, Hn = { class: "acc-bar-pair" }, Un = ["title"], Wn = ["title"], Gn = {
	class: "acc-card",
	style: { "margin-top": "16px" }
}, Kn = { class: "acc-head" }, qn = { class: "acc-table-wrap" }, Jn = { class: "acc-table" }, Yn = { style: { "white-space": "nowrap" } }, Xn = ["onClick"], Zn = { class: "acc-num" }, Qn = { key: 0 }, $n = {
	__name: "Dashboard",
	emits: ["report", "go"],
	setup(e, { emit: t }) {
		let n = t, r = F(null), i = F(""), a = w(() => Math.max(1, ...(r.value?.trend || []).flatMap((e) => [e.income, e.expenses]))), o = (e) => `${Math.max(2, Math.round(Math.max(0, e) / a.value * 100))}%`;
		M(async () => {
			let e = await K("dashboard");
			e.ok ? r.value = e.data : i.value = e.error;
		});
		let c = () => ({
			from: wn(),
			to: G.today
		});
		return (e, t) => (N(), D("div", null, [
			i.value ? (N(), D("p", Tn, L(i.value), 1)) : E("", !0),
			!r.value && !i.value ? (N(), D("p", En, "Loading...")) : E("", !0),
			r.value ? (N(), D(s, { key: 2 }, [
				O("div", Dn, [
					O("div", On, [t[4] ||= O("span", null, "Cash in hand", -1), O("strong", { class: j({ "acc-neg": r.value.cash < 0 }) }, L(R(J)(r.value.cash)), 3)]),
					O("div", kn, [t[5] ||= O("span", null, "Bank balance", -1), O("strong", { class: j({ "acc-neg": r.value.bank < 0 }) }, L(R(J)(r.value.bank)), 3)]),
					O("div", An, [
						t[6] ||= O("span", null, "Customers owe you", -1),
						O("strong", null, L(R(J)(r.value.receivable)), 1),
						O("small", null, [O("button", {
							type: "button",
							class: "acc-link",
							onClick: t[0] ||= (e) => n("report", { name: "receivables" })
						}, " Who owes ")])
					]),
					O("div", jn, [
						t[7] ||= O("span", null, "You owe suppliers", -1),
						O("strong", null, L(R(J)(r.value.payable)), 1),
						O("small", null, [O("button", {
							type: "button",
							class: "acc-link",
							onClick: t[1] ||= (e) => n("report", { name: "payables" })
						}, " Who to pay ")])
					]),
					O("div", Mn, [t[8] ||= O("span", null, "Stock value in the books", -1), O("strong", null, L(R(J)(r.value.inventory)), 1)])
				]),
				O("div", Nn, [O("section", Pn, [
					t[11] ||= O("h2", null, "This month", -1),
					O("div", Fn, [
						O("div", In, [t[9] ||= O("span", null, "Income", -1), O("strong", null, L(R(J)(r.value.month.income)), 1)]),
						O("div", Ln, [t[10] ||= O("span", null, "Costs and expenses", -1), O("strong", null, L(R(J)(r.value.month.expenses)), 1)]),
						O("div", Rn, [O("span", null, L(r.value.month.profit < 0 ? "Loss" : "Profit"), 1), O("strong", { class: j(r.value.month.profit < 0 ? "acc-neg" : "acc-pos") }, L(R(J)(Math.abs(r.value.month.profit))), 3)])
					]),
					O("p", zn, [k(" Year so far (from " + L(r.value.year.from) + "): income " + L(R(J)(r.value.year.income)) + ", " + L(r.value.year.profit < 0 ? "loss" : "profit") + " " + L(R(J)(Math.abs(r.value.year.profit))) + ". ", 1), O("button", {
						type: "button",
						class: "acc-link",
						onClick: t[2] ||= (e) => n("report", {
							name: "profit-loss",
							params: c()
						})
					}, " Profit and loss ")])
				]), O("section", Bn, [
					t[12] ||= O("h2", null, "Last six months", -1),
					O("div", Vn, [(N(!0), D(s, null, I(r.value.trend, (e) => (N(), D("div", { key: e.month }, [O("div", Hn, [O("i", {
						style: nt({ height: o(e.income) }),
						title: `Income ${R(Y)(e.income) || "0"}`
					}, null, 12, Un), O("i", {
						style: nt({ height: o(e.expenses) }),
						title: `Expenses ${R(Y)(e.expenses) || "0"}`
					}, null, 12, Wn)]), O("small", null, L(e.month.slice(5)) + "/" + L(e.month.slice(2, 4)), 1)]))), 128))]),
					t[13] ||= O("p", {
						class: "acc-small acc-muted",
						style: { margin: "8px 0 0" }
					}, "Green is income, red is costs and expenses.", -1)
				])]),
				O("section", Gn, [O("div", Kn, [t[14] ||= O("h2", null, "Latest vouchers", -1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[3] ||= (e) => n("go", "vouchers")
				}, "All vouchers")]), O("div", qn, [O("table", Jn, [O("tbody", null, [(N(!0), D(s, null, I(r.value.recent, (e) => (N(), D("tr", { key: e.id }, [
					O("td", Yn, L(e.date), 1),
					O("td", null, [O("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, Xn)]),
					O("td", null, L(R(Q)(e.type)), 1),
					O("td", null, L(e.payee || e.narration), 1),
					O("td", Zn, L(R(Y)(e.amount)), 1)
				]))), 128)), r.value.recent.length ? E("", !0) : (N(), D("tr", Qn, [...t[15] ||= [O("td", { class: "acc-muted" }, " Nothing posted yet. Sales and purchases post themselves; use Settings to bring in records made before Accounts was switched on. ", -1)]]))])])])])
			], 64)) : E("", !0)
		]));
	}
}, er = {
	class: "acc-row",
	style: {
		"flex-wrap": "nowrap",
		gap: "6px"
	}
}, tr = ["value"], nr = {
	class: "acc-picker",
	style: {
		flex: "1",
		"min-width": "0"
	}
}, rr = ["placeholder"], ir = {
	key: 0,
	class: "acc-picker-list"
}, ar = ["onMousedown"], or = {
	__name: "PartyPicker",
	props: {
		modelValue: {
			type: Object,
			default: null
		},
		types: {
			type: Array,
			default: () => [
				"customer",
				"supplier",
				"employee"
			]
		},
		placeholder: {
			type: String,
			default: "Search by name"
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = F(n.modelValue?.type || n.types[0]), a = F(n.modelValue?.name || ""), o = F([]), c = F(!1), l = null;
		H(() => n.modelValue, (e) => {
			a.value = e?.name || "", e?.type && (i.value = e.type);
		}), H(() => n.types, (e) => {
			e.includes(i.value) || (i.value = e[0], p());
		});
		async function u() {
			let e = await K("parties", {
				type: i.value,
				q: a.value
			});
			o.value = e.ok ? e.data : [], c.value = !0;
		}
		function d() {
			n.modelValue && r("update:modelValue", null), clearTimeout(l), l = setTimeout(u, 250);
		}
		function f(e) {
			r("update:modelValue", e), a.value = e.name, c.value = !1;
		}
		function p() {
			a.value = "", o.value = [], r("update:modelValue", null);
		}
		function m() {
			p();
		}
		function h() {
			setTimeout(() => {
				c.value = !1;
			}, 150);
		}
		return (t, n) => (N(), D("div", er, [e.types.length > 1 ? U((N(), D("select", {
			key: 0,
			"onUpdate:modelValue": n[0] ||= (e) => i.value = e,
			class: "acc-select",
			style: {
				width: "110px",
				"flex-shrink": "0"
			},
			"aria-label": "Party type",
			onChange: m
		}, [(N(!0), D(s, null, I(e.types, (e) => (N(), D("option", {
			key: e,
			value: e
		}, L(e.charAt(0).toUpperCase() + e.slice(1)), 9, tr))), 128))], 544)), [[B, i.value]]) : E("", !0), O("div", nr, [U(O("input", {
			"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
			type: "text",
			class: "acc-input",
			placeholder: e.placeholder,
			autocomplete: "off",
			onInput: d,
			onFocus: u,
			onBlur: h
		}, null, 40, rr), [[V, a.value]]), c.value && o.value.length ? (N(), D("ul", ir, [(N(!0), D(s, null, I(o.value, (e) => (N(), D("li", { key: e.id }, [O("button", {
			type: "button",
			onMousedown: W((t) => f(e), ["prevent"])
		}, L(e.name), 41, ar)]))), 128))])) : E("", !0)])]));
	}
}, sr = { class: "acc-head" }, cr = { class: "acc-grid" }, lr = { class: "acc-field" }, ur = {
	key: 0,
	class: "acc-field"
}, dr = ["value"], fr = {
	key: 1,
	class: "acc-field"
}, pr = { class: "acc-field" }, mr = {
	class: "acc-table-wrap",
	style: { "margin-top": "16px" }
}, hr = { class: "acc-table" }, gr = { style: { "min-width": "220px" } }, _r = {
	key: 1,
	class: "acc-num",
	style: { width: "150px" }
}, vr = ["onUpdate:modelValue", "onChange"], yr = ["value"], br = ["onUpdate:modelValue"], xr = ["onUpdate:modelValue", "onInput"], Sr = ["onUpdate:modelValue", "onInput"], Cr = { key: 1 }, wr = ["onUpdate:modelValue"], Tr = ["onClick"], Er = { class: "acc-num" }, Dr = { class: "acc-num" }, Or = {
	key: 1,
	class: "acc-num"
}, kr = {
	key: 0,
	class: "acc-small acc-neg"
}, Ar = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, jr = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Mr = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Nr = ["disabled"], Pr = {
	__name: "VoucherForm",
	props: { type: {
		type: String,
		required: !0
	} },
	emits: ["saved", "cancel"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = {
			receivable: ["customer"],
			payable: ["supplier"],
			advance: ["employee"]
		}, a = {
			supplier_payment: {
				label: "Supplier payment",
				key: "payable",
				paying: !0
			},
			customer_receipt: {
				label: "Customer receipt",
				key: "receivable",
				paying: !1
			}
		}, o = w(() => n.type === "journal" || n.type === "opening"), c = w(() => a[n.type] || null), l = w(() => c.value ? c.value.paying : [
			"cash_payment",
			"bank_payment",
			"expense"
		].includes(n.type)), u = w(() => (c.value ? c.value.label : Q(n.type)).toLowerCase()), d = w(() => n.type.startsWith("cash_") ? ["cash"] : n.type.startsWith("bank_") ? ["bank"] : ["cash", "bank"]), f = w(() => Z((e) => d.value.includes(e.kind))), p = w(() => Z((e) => n.type === "expense" ? e.type === "expense" : o.value || e.id !== h.moneyAccountId)), m = () => ({
			account_id: null,
			party: null,
			amount: "",
			debit: "",
			credit: "",
			memo: ""
		}), h = P({
			date: G.today,
			narration: "",
			reference: "",
			payee: "",
			moneyAccountId: null,
			lines: [m(), m()]
		}), g = F(""), _ = F(!1);
		function v() {
			h.date = G.today, h.narration = "", h.reference = "", h.payee = "", h.moneyAccountId = f.value[0]?.id ?? null, h.lines = o.value ? [m(), m()] : [m()], c.value && (h.lines[0].account_id = G.accounts.find((e) => e.system_key === c.value.key)?.id ?? null), g.value = "";
		}
		H(() => n.type, v, { immediate: !0 });
		let y = (e) => G.accounts.find((t) => t.id === e), b = (e) => i[y(e.account_id)?.kind] || null;
		function x(e) {
			let t = b(e);
			(!t || e.party && !t.includes(e.party.type)) && (e.party = null);
		}
		let S = (e) => {
			let t = Number(e);
			return Number.isFinite(t) && t > 0 ? Math.round(t * 100) / 100 : 0;
		}, C = w(() => {
			if (o.value) {
				let e = h.lines.reduce((e, t) => e + S(t.debit), 0), t = h.lines.reduce((e, t) => e + S(t.credit), 0);
				return {
					debit: e,
					credit: t,
					difference: Math.round((e - t) * 100) / 100
				};
			}
			let e = h.lines.reduce((e, t) => e + S(t.amount), 0);
			return {
				debit: e,
				credit: e,
				difference: 0
			};
		});
		function ee() {
			h.lines.push(m());
		}
		function te(e) {
			h.lines.splice(e, 1), h.lines.length || h.lines.push(m());
		}
		function ne() {
			let e = [];
			if (h.lines.forEach((t) => {
				let n = o.value ? S(t.debit) : l.value ? S(t.amount) : 0, r = o.value ? S(t.credit) : l.value ? 0 : S(t.amount);
				t.account_id && (n || r) && e.push({
					account_id: t.account_id,
					debit: n,
					credit: r,
					party_type: t.party?.type || null,
					party_id: t.party?.id || null,
					memo: t.memo || null
				});
			}), !o.value && e.length) {
				let t = C.value.debit;
				e.push({
					account_id: h.moneyAccountId,
					debit: l.value ? 0 : t,
					credit: l.value ? t : 0,
					party_type: null,
					party_id: null,
					memo: null
				});
			}
			return e;
		}
		async function re() {
			if (g.value = "", !o.value && !h.moneyAccountId) {
				g.value = "Choose the cash or bank account.";
				return;
			}
			let e = ne();
			if (e.length < 2) {
				g.value = "Add at least one line with an account and an amount.";
				return;
			}
			if (o.value && C.value.difference !== 0) {
				g.value = "Debits and credits must be equal.";
				return;
			}
			_.value = !0;
			let t = n.type;
			c.value && (t = `${y(h.moneyAccountId)?.kind === "bank" ? "bank" : "cash"}_${l.value ? "payment" : "receipt"}`);
			let i = await q("vouchers", {
				type: t,
				date: h.date,
				narration: h.narration || null,
				reference: h.reference || null,
				payee: h.payee || null,
				lines: e
			});
			_.value = !1, i.ok ? (v(), r("saved", i.data.voucher)) : g.value = i.error;
		}
		return (t, n) => (N(), D("form", {
			class: "acc-card",
			onSubmit: W(re, ["prevent"])
		}, [
			O("div", sr, [O("h2", null, "New " + L(u.value), 1), O("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			O("div", cr, [
				O("label", lr, [n[6] ||= O("span", null, "Date", -1), U(O("input", {
					"onUpdate:modelValue": n[1] ||= (e) => h.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, h.date]])]),
				o.value ? E("", !0) : (N(), D("label", ur, [O("span", null, L(l.value ? "Paid from" : "Received in"), 1), U(O("select", {
					"onUpdate:modelValue": n[2] ||= (e) => h.moneyAccountId = e,
					class: "acc-select",
					required: ""
				}, [(N(!0), D(s, null, I(f.value, (e) => (N(), D("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, dr))), 128))], 512), [[B, h.moneyAccountId]])])),
				o.value ? E("", !0) : (N(), D("label", fr, [O("span", null, L(l.value ? "Paid to" : "Received from"), 1), U(O("input", {
					"onUpdate:modelValue": n[3] ||= (e) => h.payee = e,
					type: "text",
					class: "acc-input",
					maxlength: "160"
				}, null, 512), [[V, h.payee]])])),
				O("label", pr, [n[7] ||= O("span", null, "Reference (cheque, bill or slip number)", -1), U(O("input", {
					"onUpdate:modelValue": n[4] ||= (e) => h.reference = e,
					type: "text",
					class: "acc-input",
					maxlength: "120"
				}, null, 512), [[V, h.reference]])])
			]),
			O("div", mr, [O("table", hr, [
				O("thead", null, [O("tr", null, [
					O("th", gr, L(e.type === "expense" ? "Expense head" : "Account"), 1),
					n[10] ||= O("th", { style: { "min-width": "220px" } }, "Party", -1),
					n[11] ||= O("th", { style: { "min-width": "160px" } }, "Note", -1),
					o.value ? (N(), D(s, { key: 0 }, [n[8] ||= O("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Debit", -1), n[9] ||= O("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Credit", -1)], 64)) : (N(), D("th", _r, "Amount")),
					n[12] ||= O("th", { style: { width: "40px" } }, null, -1)
				])]),
				O("tbody", null, [(N(!0), D(s, null, I(h.lines, (e, t) => (N(), D("tr", { key: t }, [
					O("td", null, [U(O("select", {
						"onUpdate:modelValue": (t) => e.account_id = t,
						class: "acc-select",
						"aria-label": "Account",
						onChange: (t) => x(e)
					}, [n[13] ||= O("option", { value: null }, "Choose...", -1), (N(!0), D(s, null, I(p.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, yr))), 128))], 40, vr), [[B, e.account_id]])]),
					O("td", null, [b(e) ? (N(), T(or, {
						key: 0,
						modelValue: e.party,
						"onUpdate:modelValue": (t) => e.party = t,
						types: b(e)
					}, null, 8, [
						"modelValue",
						"onUpdate:modelValue",
						"types"
					])) : E("", !0)]),
					O("td", null, [U(O("input", {
						"onUpdate:modelValue": (t) => e.memo = t,
						type: "text",
						class: "acc-input",
						maxlength: "255",
						"aria-label": "Note"
					}, null, 8, br), [[V, e.memo]])]),
					o.value ? (N(), D(s, { key: 0 }, [O("td", null, [U(O("input", {
						"onUpdate:modelValue": (t) => e.debit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Debit",
						onInput: (t) => e.debit && (e.credit = "")
					}, null, 40, xr), [[V, e.debit]])]), O("td", null, [U(O("input", {
						"onUpdate:modelValue": (t) => e.credit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Credit",
						onInput: (t) => e.credit && (e.debit = "")
					}, null, 40, Sr), [[V, e.credit]])])], 64)) : (N(), D("td", Cr, [U(O("input", {
						"onUpdate:modelValue": (t) => e.amount = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Amount"
					}, null, 8, wr), [[V, e.amount]])])),
					O("td", null, [O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						"aria-label": "Remove line",
						onClick: (e) => te(t)
					}, " × ", 8, Tr)])
				]))), 128))]),
				O("tfoot", null, [O("tr", null, [
					O("td", { colspan: "3" }, [O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: ee
					}, "Add line")]),
					o.value ? (N(), D(s, { key: 0 }, [O("td", Er, L(R(Y)(C.value.debit) || "0.00"), 1), O("td", Dr, L(R(Y)(C.value.credit) || "0.00"), 1)], 64)) : (N(), D("td", Or, L(R(Y)(C.value.debit) || "0.00"), 1)),
					n[14] ||= O("td", null, null, -1)
				])])
			])]),
			o.value && C.value.difference !== 0 ? (N(), D("p", kr, " Out of balance by " + L(R(Y)(Math.abs(C.value.difference))), 1)) : E("", !0),
			O("label", Ar, [n[15] ||= O("span", null, "Narration", -1), U(O("input", {
				"onUpdate:modelValue": n[5] ||= (e) => h.narration = e,
				type: "text",
				class: "acc-input",
				maxlength: "1000"
			}, null, 512), [[V, h.narration]])]),
			g.value ? (N(), D("p", jr, L(g.value), 1)) : E("", !0),
			O("div", Mr, [O("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: _.value
			}, L(_.value ? "Saving..." : "Post voucher"), 9, Nr)])
		], 32));
	}
}, Fr = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ir = ["onClick"], Lr = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Rr = { class: "acc-card" }, zr = { class: "acc-head" }, Br = {
	key: 0,
	class: "acc-field",
	style: { width: "180px" }
}, Vr = ["value"], Hr = {
	class: "acc-field",
	style: { width: "150px" }
}, Ur = {
	class: "acc-field",
	style: { width: "150px" }
}, Wr = {
	class: "acc-field",
	style: { width: "130px" }
}, Gr = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "160px"
	}
}, Kr = {
	key: 0,
	class: "acc-message acc-message-bad"
}, qr = { class: "acc-table-wrap" }, Jr = { style: { "white-space": "nowrap" } }, Yr = ["onClick"], Xr = { class: "acc-num" }, Zr = { key: 0 }, Qr = {
	colspan: "7",
	class: "acc-muted"
}, $r = {
	key: 1,
	class: "acc-row acc-noprint",
	style: { "margin-top": "12px" }
}, ei = ["disabled"], ti = { class: "acc-muted" }, ni = ["disabled"], ri = {
	__name: "Vouchers",
	props: { preset: {
		type: String,
		default: ""
	} },
	setup(e) {
		let t = e, n = P({
			type: t.preset,
			from: "",
			to: "",
			q: "",
			status: ""
		}), r = P({
			rows: [],
			total: 0,
			page: 1,
			per_page: 50
		}), i = F(!1), a = F(""), o = F(""), c = F(""), l = F(null), u = w(() => G.can.post ? t.preset ? [t.preset] : [
			"customer_receipt",
			"supplier_payment",
			"journal",
			"cash_payment",
			"cash_receipt",
			"bank_payment",
			"bank_receipt",
			"expense",
			...G.can.manage ? ["opening"] : []
		] : []), d = {
			customer_receipt: "Customer receipt",
			supplier_payment: "Supplier payment"
		}, f = (e) => (d[e] || Q(e)).toLowerCase(), p = w(() => Math.max(1, Math.ceil(r.total / r.per_page)));
		async function m(e = 1) {
			i.value = !0;
			let t = await K("vouchers", {
				...n,
				page: e
			});
			i.value = !1, t.ok ? (a.value = "", Object.assign(r, t.data)) : a.value = t.error;
		}
		function h(e) {
			o.value = "", c.value = `${e.number} posted.`, m(1);
		}
		function g() {
			Object.assign(n, {
				type: t.preset,
				from: "",
				to: "",
				q: "",
				status: ""
			}), m(1);
		}
		return M(() => m(1)), H(() => G.voucherChanged, () => m(r.page)), (t, d) => (N(), D("div", null, [
			u.value.length && !o.value ? (N(), D("div", Fr, [(N(!0), D(s, null, I(u.value, (e) => (N(), D("button", {
				key: e,
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": u.value.length === 1 }]),
				onClick: (t) => {
					o.value = e, c.value = "";
				}
			}, " New " + L(f(e)), 11, Ir))), 128))])) : E("", !0),
			o.value ? (N(), T(Pr, {
				key: 1,
				type: o.value,
				onSaved: h,
				onCancel: d[0] ||= (e) => o.value = ""
			}, null, 8, ["type"])) : E("", !0),
			c.value ? (N(), D("p", Lr, L(c.value), 1)) : E("", !0),
			O("section", Rr, [
				O("div", zr, [O("h2", null, L(e.preset === "expense" ? "Expenses" : "Vouchers"), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small acc-noprint",
					onClick: d[1] ||= (e) => R($)(l.value, "vouchers")
				}, " Export CSV ")]),
				O("form", {
					class: "acc-row acc-noprint",
					style: { "margin-bottom": "12px" },
					onSubmit: d[7] ||= W((e) => m(1), ["prevent"])
				}, [
					e.preset ? E("", !0) : (N(), D("label", Br, [d[11] ||= O("span", null, "Type", -1), U(O("select", {
						"onUpdate:modelValue": d[2] ||= (e) => n.type = e,
						class: "acc-select"
					}, [d[10] ||= O("option", { value: "" }, "All types", -1), (N(!0), D(s, null, I(R(Cn), (e, t) => (N(), D("option", {
						key: t,
						value: t
					}, L(e), 9, Vr))), 128))], 512), [[B, n.type]])])),
					O("label", Hr, [d[12] ||= O("span", null, "From", -1), U(O("input", {
						"onUpdate:modelValue": d[3] ||= (e) => n.from = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.from]])]),
					O("label", Ur, [d[13] ||= O("span", null, "To", -1), U(O("input", {
						"onUpdate:modelValue": d[4] ||= (e) => n.to = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.to]])]),
					O("label", Wr, [d[15] ||= O("span", null, "Status", -1), U(O("select", {
						"onUpdate:modelValue": d[5] ||= (e) => n.status = e,
						class: "acc-select"
					}, [...d[14] ||= [
						O("option", { value: "" }, "All", -1),
						O("option", { value: "posted" }, "Posted", -1),
						O("option", { value: "void" }, "Void", -1)
					]], 512), [[B, n.status]])]),
					O("label", Gr, [d[16] ||= O("span", null, "Search", -1), U(O("input", {
						"onUpdate:modelValue": d[6] ||= (e) => n.q = e,
						type: "search",
						class: "acc-input",
						placeholder: "Number, party, narration"
					}, null, 512), [[V, n.q]])]),
					d[17] ||= O("button", {
						type: "submit",
						class: "acc-btn"
					}, "Show", -1),
					O("button", {
						type: "button",
						class: "acc-btn",
						onClick: g
					}, "Clear")
				], 32),
				a.value ? (N(), D("p", Kr, L(a.value), 1)) : E("", !0),
				O("div", qr, [O("table", {
					ref_key: "table",
					ref: l,
					class: "acc-table"
				}, [d[18] ||= O("thead", null, [O("tr", null, [
					O("th", null, "Date"),
					O("th", null, "Number"),
					O("th", null, "Type"),
					O("th", null, "Party"),
					O("th", null, "Narration"),
					O("th", { class: "acc-num" }, "Amount"),
					O("th", null, "Status")
				])], -1), O("tbody", null, [(N(!0), D(s, null, I(r.rows, (e) => (N(), D("tr", { key: e.id }, [
					O("td", Jr, L(e.date), 1),
					O("td", null, [O("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, Yr)]),
					O("td", null, L(R(Q)(e.type)), 1),
					O("td", null, L(e.payee), 1),
					O("td", null, L(e.narration), 1),
					O("td", Xr, L(R(Y)(e.amount)), 1),
					O("td", null, [O("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Void" : "Posted"), 3)])
				]))), 128)), r.rows.length ? E("", !0) : (N(), D("tr", Zr, [O("td", Qr, L(i.value ? "Loading..." : "No vouchers match."), 1)]))])], 512)]),
				p.value > 1 ? (N(), D("div", $r, [
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page <= 1,
						onClick: d[8] ||= (e) => m(r.page - 1)
					}, " Previous ", 8, ei),
					O("span", ti, "Page " + L(r.page) + " of " + L(p.value) + " (" + L(r.total) + " vouchers)", 1),
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page >= p.value,
						onClick: d[9] ||= (e) => m(r.page + 1)
					}, " Next ", 8, ni)
				])) : E("", !0)
			])
		]));
	}
}, ii = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, ai = { class: "acc-head" }, oi = { class: "acc-grid" }, si = { class: "acc-field" }, ci = { class: "acc-field" }, li = { class: "acc-field" }, ui = ["disabled"], di = ["value"], fi = {
	key: 0,
	class: "acc-field"
}, pi = ["value"], mi = {
	key: 0,
	class: "acc-grid",
	style: { "margin-top": "12px" }
}, hi = { class: "acc-field" }, gi = { class: "acc-field" }, _i = { class: "acc-field" }, vi = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, yi = {
	key: 1,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, bi = {
	key: 2,
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, xi = {
	key: 3,
	class: "acc-message acc-message-bad"
}, Si = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Ci = {
	key: 2,
	class: "acc-message acc-message-ok"
}, wi = { class: "acc-card" }, Ti = { class: "acc-head" }, Ei = { class: "acc-table-wrap" }, Di = { class: "acc-group" }, Oi = { colspan: "5" }, ki = ["onClick"], Ai = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, ji = { class: "acc-muted" }, Mi = { class: "acc-noprint" }, Ni = ["onClick"], Pi = {
	__name: "Chart",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = [
			{
				name: "asset",
				label: "Assets"
			},
			{
				name: "liability",
				label: "Liabilities"
			},
			{
				name: "equity",
				label: "Owner equity"
			},
			{
				name: "income",
				label: "Income"
			},
			{
				name: "expense",
				label: "Expenses"
			}
		], i = {
			asset: [
				["", "Ordinary asset"],
				["cash", "Cash"],
				["bank", "Bank account"],
				["fixed_asset", "Fixed asset"]
			],
			expense: [["", "Ordinary expense"], ["cogs", "Cost of goods sold"]]
		}, a = F(null), o = F(""), c = F(""), l = F(null), u = P({
			id: null,
			code: "",
			name: "",
			type: "expense",
			kind: "",
			bank_name: "",
			account_number: "",
			branch: "",
			notes: "",
			is_active: !0,
			system: !1
		}), d = w(() => r.map((e) => ({
			...e,
			accounts: G.accounts.filter((t) => t.type === e.name)
		}))), f = (e) => [
			"liability",
			"equity",
			"income"
		].includes(e.type) ? -e.balance : e.balance;
		function p(e = null) {
			o.value = "", c.value = "", Object.assign(u, e ? {
				...e,
				kind: e.kind || "",
				bank_name: e.bank_name || "",
				account_number: e.account_number || "",
				branch: e.branch || "",
				notes: e.notes || ""
			} : {
				id: null,
				code: "",
				name: "",
				type: "expense",
				kind: "",
				bank_name: "",
				account_number: "",
				branch: "",
				notes: "",
				is_active: !0,
				system: !1
			}), a.value = e ? e.id : "new";
		}
		function m() {
			p();
			let e = G.accounts.map((e) => Number(e.code)).filter((e) => e >= 1010 && e < 1100);
			u.type = "asset", u.kind = "bank", u.code = String(e.length ? Math.max(...e) + 1 : 1010);
		}
		async function h() {
			let e = await q(u.id ? `accounts/${u.id}` : "accounts", {
				code: u.code,
				name: u.name,
				type: u.type,
				kind: u.kind || null,
				bank_name: u.bank_name || null,
				account_number: u.account_number || null,
				branch: u.branch || null,
				notes: u.notes || null,
				is_active: u.is_active
			});
			e.ok ? (G.accounts = e.data.accounts, a.value = null, c.value = "Saved.") : o.value = e.error;
		}
		async function g() {
			if (!window.confirm(`Delete account ${u.code} ${u.name}?`)) return;
			let e = await q(`accounts/${u.id}/delete`);
			e.ok ? (G.accounts = e.data.accounts, a.value = null, c.value = "Deleted.") : o.value = e.error;
		}
		let _ = (e) => n("report", {
			name: "ledger",
			params: { account_id: e.id }
		});
		return Sn(), (e, t) => (N(), D("div", null, [
			R(G).can.manage && !a.value ? (N(), D("div", ii, [O("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => p()
			}, "New account"), O("button", {
				type: "button",
				class: "acc-btn",
				onClick: m
			}, "New bank account")])) : E("", !0),
			a.value ? (N(), D("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(h, ["prevent"])
			}, [
				O("div", ai, [O("h2", null, L(u.id ? "Edit account" : "New account"), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => a.value = null
				}, "Cancel")]),
				O("div", oi, [
					O("label", si, [t[13] ||= O("span", null, "Code", -1), U(O("input", {
						"onUpdate:modelValue": t[2] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, u.code]])]),
					O("label", ci, [t[14] ||= O("span", null, "Name", -1), U(O("input", {
						"onUpdate:modelValue": t[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, u.name]])]),
					O("label", li, [t[15] ||= O("span", null, "Type", -1), U(O("select", {
						"onUpdate:modelValue": t[4] ||= (e) => u.type = e,
						class: "acc-select",
						disabled: u.system,
						onChange: t[5] ||= (e) => u.kind = ""
					}, [(N(), D(s, null, I(r, (e) => O("option", {
						key: e.name,
						value: e.name
					}, L(e.label), 9, di)), 64))], 40, ui), [[B, u.type]])]),
					i[u.type] && !u.system ? (N(), D("label", fi, [t[16] ||= O("span", null, "Used as", -1), U(O("select", {
						"onUpdate:modelValue": t[6] ||= (e) => u.kind = e,
						class: "acc-select"
					}, [(N(!0), D(s, null, I(i[u.type], ([e, t]) => (N(), D("option", {
						key: e,
						value: e
					}, L(t), 9, pi))), 128))], 512), [[B, u.kind]])])) : E("", !0)
				]),
				u.kind === "bank" ? (N(), D("div", mi, [
					O("label", hi, [t[17] ||= O("span", null, "Bank name", -1), U(O("input", {
						"onUpdate:modelValue": t[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])]),
					O("label", gi, [t[18] ||= O("span", null, "Account number or IBAN", -1), U(O("input", {
						"onUpdate:modelValue": t[8] ||= (e) => u.account_number = e,
						type: "text",
						class: "acc-input",
						maxlength: "60"
					}, null, 512), [[V, u.account_number]])]),
					O("label", _i, [t[19] ||= O("span", null, "Branch", -1), U(O("input", {
						"onUpdate:modelValue": t[9] ||= (e) => u.branch = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.branch]])])
				])) : E("", !0),
				O("label", vi, [t[20] ||= O("span", null, "Notes", -1), U(O("input", {
					"onUpdate:modelValue": t[10] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				u.id && !u.system ? (N(), D("label", yi, [U(O("input", {
					"onUpdate:modelValue": t[11] ||= (e) => u.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, u.is_active]]), t[21] ||= O("span", null, "Active (can be used on new vouchers)", -1)])) : E("", !0),
				u.system ? (N(), D("p", bi, " Automatic postings use this account, so its type cannot change and it cannot be deleted. ")) : E("", !0),
				o.value ? (N(), D("p", xi, L(o.value), 1)) : E("", !0),
				O("div", Si, [t[22] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save", -1), u.id && !u.system ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger",
					onClick: g
				}, " Delete ")) : E("", !0)])
			], 32)) : E("", !0),
			c.value ? (N(), D("p", Ci, L(c.value), 1)) : E("", !0),
			O("section", wi, [O("div", Ti, [t[23] ||= O("h2", null, "Chart of accounts", -1), O("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[12] ||= (e) => R($)(l.value, "chart-of-accounts")
			}, " Export CSV ")]), O("div", Ei, [O("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [t[24] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Code"),
				O("th", null, "Account"),
				O("th", null, "Details"),
				O("th", { class: "acc-num" }, "Balance"),
				O("th", { class: "acc-noprint" })
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(d.value, (e) => (N(), D(s, { key: e.name }, [O("tr", Di, [O("td", Oi, L(e.label), 1)]), (N(!0), D(s, null, I(e.accounts, (e) => (N(), D("tr", { key: e.id }, [
				O("td", null, L(e.code), 1),
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, ki), e.is_active ? E("", !0) : (N(), D("span", Ai, "Inactive"))]),
				O("td", ji, L([
					e.bank_name,
					e.account_number,
					e.branch,
					e.notes
				].filter(Boolean).join(" · ")), 1),
				O("td", { class: j(["acc-num", { "acc-neg": f(e) < 0 }]) }, L(R(Y)(f(e)) || "0.00"), 3),
				O("td", Mi, [R(G).can.manage ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: (t) => p(e)
				}, " Edit ", 8, Ni)) : E("", !0)])
			]))), 128))], 64))), 128))])], 512)])])
		]));
	}
}, Fi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ii = { class: "acc-head" }, Li = { class: "acc-grid" }, Ri = { class: "acc-field" }, zi = { class: "acc-field" }, Bi = { class: "acc-field" }, Vi = ["value"], Hi = { class: "acc-field" }, Ui = ["value"], Wi = { class: "acc-field" }, Gi = { class: "acc-field" }, Ki = { class: "acc-field" }, qi = { class: "acc-field" }, Ji = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Yi = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Xi = { class: "acc-head" }, Zi = { class: "acc-row" }, Qi = {
	class: "acc-field",
	style: { width: "180px" }
}, $i = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ea = { class: "acc-head" }, ta = { class: "acc-grid" }, na = { class: "acc-field" }, ra = { class: "acc-field" }, ia = { class: "acc-field" }, aa = ["value"], oa = {
	key: 0,
	class: "acc-message acc-message-bad"
}, sa = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ca = {
	key: 5,
	class: "acc-message acc-message-bad"
}, la = { class: "acc-card" }, ua = { class: "acc-head" }, da = { class: "acc-table-wrap" }, fa = {
	key: 0,
	class: "acc-muted acc-small"
}, pa = { style: { "white-space": "nowrap" } }, ma = { class: "acc-num" }, ha = { class: "acc-num" }, ga = { class: "acc-num" }, _a = { class: "acc-num" }, va = { class: "acc-noprint" }, ya = ["onClick"], ba = { key: 0 }, xa = { key: 0 }, Sa = { class: "acc-num" }, Ca = { class: "acc-num" }, wa = { class: "acc-num" }, Ta = {
	__name: "Assets",
	setup(e) {
		let t = F([]), n = F(""), r = F(""), i = F(""), a = F(null), o = w(() => Z((e) => e.kind === "fixed_asset")), c = w(() => Z((e) => [
			"cash",
			"bank",
			"payable"
		].includes(e.kind) || e.system_key === "opening" || e.system_key === "capital")), l = w(() => Z((e) => ["cash", "bank"].includes(e.kind))), u = P({
			name: "",
			code: "",
			account_id: null,
			paid_from_account_id: null,
			purchased_on: G.today,
			cost: "",
			salvage: "",
			life_months: 60,
			notes: ""
		}), d = P({ through: G.today }), f = P({
			id: null,
			name: "",
			date: G.today,
			amount: "",
			account_id: null
		}), p = w(() => t.value.filter((e) => e.status === "active").reduce((e, t) => ({
			cost: e.cost + t.cost,
			depreciated: e.depreciated + t.depreciated,
			book: e.book + t.book_value
		}), {
			cost: 0,
			depreciated: 0,
			book: 0
		}));
		async function m() {
			let e = await K("assets");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function h(e) {
			i.value = e, n.value = "", r.value = "", e === "new" && Object.assign(u, {
				name: "",
				code: "",
				account_id: o.value[0]?.id ?? null,
				paid_from_account_id: c.value[0]?.id ?? null,
				purchased_on: G.today,
				cost: "",
				salvage: "",
				life_months: 60,
				notes: ""
			});
		}
		async function g() {
			let e = await q("assets", {
				...u,
				salvage: u.salvage || 0,
				code: u.code || null,
				notes: u.notes || null
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset recorded and its voucher posted.") : n.value = e.error;
		}
		async function _() {
			let e = await q("depreciation", { through: d.through });
			e.ok ? (t.value = e.data.assets_list, i.value = "", r.value = e.data.posted ? `Depreciation of ${J(e.data.amount)} posted for ${e.data.assets} asset(s).` : "Nothing to depreciate up to that date.") : n.value = e.error;
		}
		function v(e) {
			h("dispose"), Object.assign(f, {
				id: e.id,
				name: e.name,
				date: G.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function y() {
			let e = await q(`assets/${f.id}/dispose`, {
				date: f.date,
				amount: f.amount || 0,
				account_id: f.account_id
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset disposed and its voucher posted.") : n.value = e.error;
		}
		return M(m), (e, m) => (N(), D("div", null, [
			R(G).can.post && !i.value ? (N(), D("div", Fi, [O("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m[0] ||= (e) => h("new")
			}, "New asset"), O("button", {
				type: "button",
				class: "acc-btn",
				onClick: m[1] ||= (e) => h("depreciate")
			}, "Run depreciation")])) : E("", !0),
			i.value === "new" ? (N(), D("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(g, ["prevent"])
			}, [
				O("div", Ii, [m[19] ||= O("h2", null, "New asset", -1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[2] ||= (e) => i.value = ""
				}, "Cancel")]),
				O("div", Li, [
					O("label", Ri, [m[20] ||= O("span", null, "Name", -1), U(O("input", {
						"onUpdate:modelValue": m[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, u.name]])]),
					O("label", zi, [m[21] ||= O("span", null, "Tag or serial number", -1), U(O("input", {
						"onUpdate:modelValue": m[4] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, u.code]])]),
					O("label", Bi, [m[22] ||= O("span", null, "Asset account", -1), U(O("select", {
						"onUpdate:modelValue": m[5] ||= (e) => u.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), D(s, null, I(o.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Vi))), 128))], 512), [[B, u.account_id]])]),
					O("label", Hi, [m[23] ||= O("span", null, "Paid from", -1), U(O("select", {
						"onUpdate:modelValue": m[6] ||= (e) => u.paid_from_account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), D(s, null, I(c.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Ui))), 128))], 512), [[B, u.paid_from_account_id]])]),
					O("label", Wi, [m[24] ||= O("span", null, "Bought on", -1), U(O("input", {
						"onUpdate:modelValue": m[7] ||= (e) => u.purchased_on = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.purchased_on]])]),
					O("label", Gi, [m[25] ||= O("span", null, "Cost", -1), U(O("input", {
						"onUpdate:modelValue": m[8] ||= (e) => u.cost = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.cost]])]),
					O("label", Ki, [m[26] ||= O("span", null, "Resale value at end of life", -1), U(O("input", {
						"onUpdate:modelValue": m[9] ||= (e) => u.salvage = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, u.salvage]])]),
					O("label", qi, [m[27] ||= O("span", null, "Useful life (months)", -1), U(O("input", {
						"onUpdate:modelValue": m[10] ||= (e) => u.life_months = e,
						type: "number",
						min: "1",
						max: "1200",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[
						V,
						u.life_months,
						void 0,
						{ number: !0 }
					]])])
				]),
				O("label", Ji, [m[28] ||= O("span", null, "Notes", -1), U(O("input", {
					"onUpdate:modelValue": m[11] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				m[29] ||= O("p", {
					class: "acc-small acc-muted",
					style: { margin: "12px 0 0" }
				}, " For an asset you already owned before using Accounts, choose Opening balance equity under \"Paid from\". ", -1),
				n.value ? (N(), D("p", Yi, L(n.value), 1)) : E("", !0),
				m[30] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save asset", -1)
			], 32)) : E("", !0),
			i.value === "depreciate" ? (N(), D("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				O("div", Xi, [m[31] ||= O("h2", null, "Run depreciation", -1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[12] ||= (e) => i.value = ""
				}, "Cancel")]),
				m[34] ||= O("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts one voucher for every full month each active asset has been owned and not yet depreciated, spread evenly over its useful life. ", -1),
				O("div", Zi, [O("label", Qi, [m[32] ||= O("span", null, "Up to", -1), U(O("input", {
					"onUpdate:modelValue": m[13] ||= (e) => d.through = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.through]])]), m[33] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Post depreciation", -1)]),
				n.value ? (N(), D("p", $i, L(n.value), 1)) : E("", !0)
			], 32)) : E("", !0),
			i.value === "dispose" ? (N(), D("form", {
				key: 3,
				class: "acc-card",
				onSubmit: W(y, ["prevent"])
			}, [
				O("div", ea, [O("h2", null, "Dispose of " + L(f.name), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[14] ||= (e) => i.value = ""
				}, "Cancel")]),
				O("div", ta, [
					O("label", na, [m[35] ||= O("span", null, "Date", -1), U(O("input", {
						"onUpdate:modelValue": m[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					O("label", ra, [m[36] ||= O("span", null, "Sold for (0 if scrapped)", -1), U(O("input", {
						"onUpdate:modelValue": m[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.amount]])]),
					O("label", ia, [m[37] ||= O("span", null, "Money received in", -1), U(O("select", {
						"onUpdate:modelValue": m[17] ||= (e) => f.account_id = e,
						class: "acc-select"
					}, [(N(!0), D(s, null, I(l.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, aa))), 128))], 512), [[B, f.account_id]])])
				]),
				n.value ? (N(), D("p", oa, L(n.value), 1)) : E("", !0),
				m[38] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-danger",
					style: { "margin-top": "16px" }
				}, "Dispose of asset", -1)
			], 32)) : E("", !0),
			r.value ? (N(), D("p", sa, L(r.value), 1)) : E("", !0),
			n.value && !i.value ? (N(), D("p", ca, L(n.value), 1)) : E("", !0),
			O("section", la, [O("div", ua, [m[39] ||= O("h2", null, "Asset register", -1), O("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: m[18] ||= (e) => R($)(a.value, "assets")
			}, "Export CSV")]), O("div", da, [O("table", {
				ref_key: "table",
				ref: a,
				class: "acc-table"
			}, [
				m[43] ||= O("thead", null, [O("tr", null, [
					O("th", null, "Asset"),
					O("th", null, "Account"),
					O("th", null, "Bought"),
					O("th", { class: "acc-num" }, "Life"),
					O("th", { class: "acc-num" }, "Cost"),
					O("th", { class: "acc-num" }, "Depreciated"),
					O("th", { class: "acc-num" }, "Book value"),
					O("th", null, "Status"),
					O("th", { class: "acc-noprint" })
				])], -1),
				O("tbody", null, [(N(!0), D(s, null, I(t.value, (e) => (N(), D("tr", { key: e.id }, [
					O("td", null, [k(L(e.name) + " ", 1), e.code ? (N(), D("span", fa, "(" + L(e.code) + ")", 1)) : E("", !0)]),
					O("td", null, L(e.account), 1),
					O("td", pa, L(e.purchased_on), 1),
					O("td", ma, L(e.life_months) + " mo", 1),
					O("td", ha, L(R(Y)(e.cost)), 1),
					O("td", ga, L(R(Y)(e.depreciated)), 1),
					O("td", _a, L(e.status === "active" ? R(Y)(e.book_value) : ""), 1),
					O("td", null, [O("span", { class: j(["acc-badge", { "acc-badge-void": e.status !== "active" }]) }, L(e.status === "active" ? "In use" : `Disposed ${e.disposed_on}`), 3)]),
					O("td", va, [R(G).can.post && e.status === "active" ? (N(), D("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, " Dispose ", 8, ya)) : E("", !0)])
				]))), 128)), t.value.length ? E("", !0) : (N(), D("tr", ba, [...m[40] ||= [O("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No assets recorded yet.", -1)]]))]),
				t.value.length ? (N(), D("tfoot", xa, [O("tr", null, [
					m[41] ||= O("td", { colspan: "4" }, "In use", -1),
					O("td", Sa, L(R(Y)(p.value.cost)), 1),
					O("td", Ca, L(R(Y)(p.value.depreciated)), 1),
					O("td", wa, L(R(Y)(p.value.book)), 1),
					m[42] ||= O("td", { colspan: "2" }, null, -1)
				])])) : E("", !0)
			], 512)])])
		]));
	}
}, Ea = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Da = { class: "acc-head" }, Oa = { class: "acc-grid" }, ka = { class: "acc-field" }, Aa = { class: "acc-field" }, ja = { class: "acc-field" }, Ma = { class: "acc-field" }, Na = { class: "acc-field" }, Pa = { class: "acc-field" }, Fa = { class: "acc-field" }, Ia = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, La = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Ra = {
	key: 1,
	class: "acc-message acc-message-bad"
}, za = { class: "acc-head" }, Ba = { class: "acc-grid" }, Va = { class: "acc-field" }, Ha = { class: "acc-field" }, Ua = { class: "acc-field" }, Wa = { class: "acc-field" }, Ga = { class: "acc-field" }, Ka = ["value"], qa = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Ja = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Ya = { class: "acc-head" }, Xa = { class: "acc-grid" }, Za = { class: "acc-field" }, Qa = { class: "acc-field" }, $a = { class: "acc-field" }, eo = ["value"], to = {
	key: 0,
	class: "acc-message acc-message-bad"
}, no = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ro = {
	key: 5,
	class: "acc-message acc-message-bad"
}, io = { class: "acc-card" }, ao = { class: "acc-head" }, oo = { class: "acc-table-wrap" }, so = ["onClick"], co = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, lo = { style: { "white-space": "nowrap" } }, uo = { class: "acc-num" }, fo = { class: "acc-num" }, po = { class: "acc-noprint" }, mo = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ho = ["onClick"], go = ["onClick"], _o = ["onClick"], vo = { key: 0 }, yo = {
	__name: "Employees",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = F([]), i = F(""), a = F(""), o = F(""), c = F(null), l = w(() => Z((e) => ["cash", "bank"].includes(e.kind))), u = w(() => G.accounts.find((e) => e.system_key === "advances")), d = P({
			id: null,
			name: "",
			code: "",
			designation: "",
			phone: "",
			national_id: "",
			joined_on: "",
			salary: "",
			is_active: !0,
			notes: ""
		}), f = P({
			employee_id: null,
			name: "",
			month: G.today.slice(0, 7),
			date: G.today,
			amount: "",
			deduct_advance: "",
			account_id: null,
			advance: 0
		}), p = P({
			employee_id: null,
			name: "",
			date: G.today,
			amount: "",
			account_id: null
		});
		async function m() {
			let e = await K("employees");
			e.ok ? r.value = e.data : i.value = e.error;
		}
		function h(e) {
			o.value = e, i.value = "", a.value = "";
		}
		function g(e = null) {
			h("form"), Object.assign(d, e ? {
				...e,
				code: e.code || "",
				designation: e.designation || "",
				phone: e.phone || "",
				national_id: e.national_id || "",
				joined_on: e.joined_on || "",
				notes: e.notes || ""
			} : {
				id: null,
				name: "",
				code: "",
				designation: "",
				phone: "",
				national_id: "",
				joined_on: "",
				salary: "",
				is_active: !0,
				notes: ""
			});
		}
		async function _() {
			let e = await q(d.id ? `employees/${d.id}` : "employees", {
				name: d.name,
				code: d.code || null,
				designation: d.designation || null,
				phone: d.phone || null,
				national_id: d.national_id || null,
				joined_on: d.joined_on || null,
				salary: d.salary || 0,
				is_active: d.is_active,
				notes: d.notes || null
			});
			e.ok ? (r.value = e.data.employees, o.value = "", a.value = "Employee saved.") : i.value = e.error;
		}
		function v(e) {
			h("pay"), Object.assign(f, {
				employee_id: e.id,
				name: e.name,
				month: G.today.slice(0, 7),
				date: G.today,
				amount: e.salary || "",
				deduct_advance: e.advance > 0 ? Math.min(e.advance, e.salary) : "",
				account_id: l.value[0]?.id ?? null,
				advance: e.advance
			});
		}
		async function y() {
			let e = await q("salary", {
				employee_id: f.employee_id,
				month: f.month,
				date: f.date,
				amount: f.amount,
				deduct_advance: f.deduct_advance || 0,
				account_id: f.account_id
			});
			e.ok ? (r.value = e.data.employees, o.value = "", a.value = `Salary posted as ${e.data.voucher.number}.`) : i.value = e.error;
		}
		function b(e) {
			h("advance"), Object.assign(p, {
				employee_id: e.id,
				name: e.name,
				date: G.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function x() {
			let e = G.accounts.find((e) => e.id === p.account_id), t = Number(p.amount);
			if (!e || !u.value || !(t > 0)) {
				i.value = "Enter an amount and choose the account it is paid from.";
				return;
			}
			let n = await q("vouchers", {
				type: e.kind === "bank" ? "bank_payment" : "cash_payment",
				date: p.date,
				narration: `Advance to ${p.name}`,
				payee: p.name,
				lines: [{
					account_id: u.value.id,
					debit: t,
					credit: 0,
					party_type: "employee",
					party_id: p.employee_id,
					memo: "Advance"
				}, {
					account_id: e.id,
					debit: 0,
					credit: t
				}]
			});
			n.ok ? (o.value = "", a.value = `Advance posted as ${n.data.voucher.number}.`, m()) : i.value = n.error;
		}
		let S = (e) => n("report", {
			name: "party-ledger",
			params: { party: {
				type: "employee",
				id: e.id,
				name: e.name
			} }
		});
		return M(m), (e, t) => (N(), D("div", null, [
			R(G).can.post && !o.value ? (N(), D("div", Ea, [O("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => g()
			}, "New employee")])) : E("", !0),
			o.value === "form" ? (N(), D("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				O("div", Da, [O("h2", null, L(d.id ? "Edit employee" : "New employee"), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => o.value = ""
				}, "Cancel")]),
				O("div", Oa, [
					O("label", ka, [t[22] ||= O("span", null, "Name", -1), U(O("input", {
						"onUpdate:modelValue": t[2] ||= (e) => d.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, d.name]])]),
					O("label", Aa, [t[23] ||= O("span", null, "Employee number", -1), U(O("input", {
						"onUpdate:modelValue": t[3] ||= (e) => d.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.code]])]),
					O("label", ja, [t[24] ||= O("span", null, "Job title", -1), U(O("input", {
						"onUpdate:modelValue": t[4] ||= (e) => d.designation = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, d.designation]])]),
					O("label", Ma, [t[25] ||= O("span", null, "Phone", -1), U(O("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.phone = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.phone]])]),
					O("label", Na, [t[26] ||= O("span", null, "National ID (CNIC)", -1), U(O("input", {
						"onUpdate:modelValue": t[6] ||= (e) => d.national_id = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.national_id]])]),
					O("label", Pa, [t[27] ||= O("span", null, "Joined on", -1), U(O("input", {
						"onUpdate:modelValue": t[7] ||= (e) => d.joined_on = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, d.joined_on]])]),
					O("label", Fa, [t[28] ||= O("span", null, "Monthly salary", -1), U(O("input", {
						"onUpdate:modelValue": t[8] ||= (e) => d.salary = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.salary]])])
				]),
				O("label", Ia, [t[29] ||= O("span", null, "Notes", -1), U(O("input", {
					"onUpdate:modelValue": t[9] ||= (e) => d.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, d.notes]])]),
				d.id ? (N(), D("label", La, [U(O("input", {
					"onUpdate:modelValue": t[10] ||= (e) => d.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, d.is_active]]), t[30] ||= O("span", null, "Still working here", -1)])) : E("", !0),
				i.value ? (N(), D("p", Ra, L(i.value), 1)) : E("", !0),
				t[31] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save employee", -1)
			], 32)) : E("", !0),
			o.value === "pay" ? (N(), D("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(y, ["prevent"])
			}, [
				O("div", za, [O("h2", null, "Pay salary: " + L(f.name), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[11] ||= (e) => o.value = ""
				}, "Cancel")]),
				O("div", Ba, [
					O("label", Va, [t[32] ||= O("span", null, "Salary month", -1), U(O("input", {
						"onUpdate:modelValue": t[12] ||= (e) => f.month = e,
						type: "month",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.month]])]),
					O("label", Ha, [t[33] ||= O("span", null, "Paid on", -1), U(O("input", {
						"onUpdate:modelValue": t[13] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					O("label", Ua, [t[34] ||= O("span", null, "Salary", -1), U(O("input", {
						"onUpdate:modelValue": t[14] ||= (e) => f.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, f.amount]])]),
					O("label", Wa, [O("span", null, "Advance to recover (owes " + L(R(Y)(f.advance) || "0.00") + ")", 1), U(O("input", {
						"onUpdate:modelValue": t[15] ||= (e) => f.deduct_advance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.deduct_advance]])]),
					O("label", Ga, [t[35] ||= O("span", null, "Paid from", -1), U(O("select", {
						"onUpdate:modelValue": t[16] ||= (e) => f.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), D(s, null, I(l.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Ka))), 128))], 512), [[B, f.account_id]])])
				]),
				O("p", qa, " Paid out: " + L(R(Y)(Math.max(0, Number(f.amount || 0) - Number(f.deduct_advance || 0))) || "0.00"), 1),
				i.value ? (N(), D("p", Ja, L(i.value), 1)) : E("", !0),
				t[36] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post salary", -1)
			], 32)) : E("", !0),
			o.value === "advance" ? (N(), D("form", {
				key: 3,
				class: "acc-card",
				onSubmit: W(x, ["prevent"])
			}, [
				O("div", Ya, [O("h2", null, "Advance to " + L(p.name), 1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[17] ||= (e) => o.value = ""
				}, "Cancel")]),
				O("div", Xa, [
					O("label", Za, [t[37] ||= O("span", null, "Date", -1), U(O("input", {
						"onUpdate:modelValue": t[18] ||= (e) => p.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, p.date]])]),
					O("label", Qa, [t[38] ||= O("span", null, "Amount", -1), U(O("input", {
						"onUpdate:modelValue": t[19] ||= (e) => p.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, p.amount]])]),
					O("label", $a, [t[39] ||= O("span", null, "Paid from", -1), U(O("select", {
						"onUpdate:modelValue": t[20] ||= (e) => p.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), D(s, null, I(l.value, (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, eo))), 128))], 512), [[B, p.account_id]])])
				]),
				i.value ? (N(), D("p", to, L(i.value), 1)) : E("", !0),
				t[40] ||= O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post advance", -1)
			], 32)) : E("", !0),
			a.value ? (N(), D("p", no, L(a.value), 1)) : E("", !0),
			i.value && !o.value ? (N(), D("p", ro, L(i.value), 1)) : E("", !0),
			O("section", io, [O("div", ao, [t[41] ||= O("h2", null, "Employees", -1), O("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[21] ||= (e) => R($)(c.value, "employees")
			}, "Export CSV")]), O("div", oo, [O("table", {
				ref_key: "table",
				ref: c,
				class: "acc-table"
			}, [t[43] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Name"),
				O("th", null, "Job title"),
				O("th", null, "Phone"),
				O("th", null, "Joined"),
				O("th", { class: "acc-num" }, "Salary"),
				O("th", { class: "acc-num" }, "Advance owed"),
				O("th", { class: "acc-noprint" })
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(r.value, (e) => (N(), D("tr", { key: e.id }, [
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => S(e)
				}, L(e.name), 9, so), e.is_active ? E("", !0) : (N(), D("span", co, "Left"))]),
				O("td", null, L(e.designation), 1),
				O("td", null, L(e.phone), 1),
				O("td", lo, L(e.joined_on), 1),
				O("td", uo, L(R(Y)(e.salary)), 1),
				O("td", fo, L(R(Y)(e.advance)), 1),
				O("td", po, [R(G).can.post ? (N(), D("div", mo, [
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Pay salary", 8, ho),
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => b(e)
					}, "Advance", 8, go),
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e)
					}, "Edit", 8, _o)
				])) : E("", !0)])
			]))), 128)), r.value.length ? E("", !0) : (N(), D("tr", vo, [...t[42] ||= [O("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No employees recorded yet.", -1)]]))])], 512)])])
		]));
	}
}, bo = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, xo = {
	key: 1,
	class: "acc-message acc-message-bad"
}, So = { class: "acc-head" }, Co = { class: "acc-grid" }, wo = { class: "acc-field" }, To = { class: "acc-field" }, Eo = { class: "acc-field" }, Do = {
	class: "acc-field acc-picker",
	style: { "margin-top": "16px" }
}, Oo = {
	key: 0,
	class: "acc-picker-list"
}, ko = ["onClick"], Ao = { class: "acc-muted" }, jo = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, Mo = { class: "acc-table" }, No = { class: "acc-muted" }, Po = { class: "acc-num" }, Fo = ["onUpdate:modelValue"], Io = ["onUpdate:modelValue"], Lo = { class: "acc-num" }, Ro = ["onClick"], zo = { key: 0 }, Bo = { key: 0 }, Vo = { class: "acc-num" }, Ho = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Uo = ["disabled"], Wo = {
	key: 3,
	class: "acc-message acc-message-ok"
}, Go = {
	key: 4,
	class: "acc-message acc-message-bad"
}, Ko = { class: "acc-card" }, qo = { class: "acc-head" }, Jo = { class: "acc-table-wrap" }, Yo = { style: { "white-space": "nowrap" } }, Xo = ["onClick"], Zo = { class: "acc-muted" }, Qo = {
	key: 0,
	class: "acc-muted acc-small"
}, $o = { class: "acc-num" }, es = { class: "acc-noprint" }, ts = ["onClick"], ns = { key: 0 }, rs = {
	__name: "PurchaseReturns",
	setup(e) {
		let t = F([]), n = F(""), r = F(""), i = F(!1), a = F(!1), o = F(null), c = P({
			supplier: null,
			date: G.today,
			notes: "",
			items: []
		}), l = P({
			term: "",
			options: [],
			open: !1
		}), u = null, d = w(() => G.can.post && G.can.stock), f = w(() => c.items.reduce((e, t) => e + Number(t.quantity || 0) * Number(t.unit_cost || 0), 0));
		async function p() {
			let e = await K("purchase-returns");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function m() {
			Object.assign(c, {
				supplier: null,
				date: G.today,
				notes: "",
				items: []
			}), Object.assign(l, {
				term: "",
				options: [],
				open: !1
			}), n.value = "", r.value = "", i.value = !0;
		}
		function h() {
			clearTimeout(u), u = setTimeout(async () => {
				if (!l.term.trim()) {
					l.options = [];
					return;
				}
				let e = await K("products", { q: l.term });
				l.options = e.ok ? e.data : [], l.open = !0;
			}, 250);
		}
		function g(e) {
			let t = c.items.find((t) => t.product_id === e.product_id && t.variant_id === e.variant_id);
			t ? t.quantity = Number(t.quantity) + 1 : c.items.push({
				...e,
				quantity: 1,
				unit_cost: e.cost
			}), Object.assign(l, {
				term: "",
				options: [],
				open: !1
			});
		}
		async function _() {
			if (n.value = "", !c.supplier) {
				n.value = "Choose the supplier.";
				return;
			}
			if (!c.items.length) {
				n.value = "Add at least one item.";
				return;
			}
			a.value = !0;
			let e = await q("purchase-returns", {
				supplier_id: c.supplier.id,
				date: c.date,
				notes: c.notes || null,
				items: c.items.map((e) => ({
					product_id: e.product_id,
					variant_id: e.variant_id,
					quantity: Number(e.quantity),
					unit_cost: Number(e.unit_cost)
				}))
			});
			a.value = !1, e.ok ? (t.value = e.data.returns, i.value = !1, r.value = "Purchase return posted. Stock is reduced and the supplier balance is lower.") : n.value = e.error;
		}
		async function v(e) {
			if (!window.confirm(`Cancel ${e.number}? The stock goes back in and the voucher is voided.`)) return;
			let i = await q(`purchase-returns/${e.id}/void`);
			i.ok ? (t.value = i.data.returns, r.value = `${e.number} cancelled.`) : n.value = i.error;
		}
		return M(p), (e, u) => (N(), D("div", null, [
			d.value && !i.value ? (N(), D("div", bo, [O("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m
			}, "New purchase return")])) : E("", !0),
			R(G).can.post && !R(G).can.stock ? (N(), D("p", xo, " A purchase return takes stock out, so it also needs the \"manage stock\" permission. ")) : E("", !0),
			i.value ? (N(), D("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				O("div", So, [u[7] ||= O("h2", null, "New purchase return", -1), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u[0] ||= (e) => i.value = !1
				}, "Cancel")]),
				O("div", Co, [
					O("label", wo, [u[8] ||= O("span", null, "Supplier", -1), A(or, {
						modelValue: c.supplier,
						"onUpdate:modelValue": u[1] ||= (e) => c.supplier = e,
						types: ["supplier"],
						placeholder: "Search suppliers"
					}, null, 8, ["modelValue"])]),
					O("label", To, [u[9] ||= O("span", null, "Date", -1), U(O("input", {
						"onUpdate:modelValue": u[2] ||= (e) => c.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, c.date]])]),
					O("label", Eo, [u[10] ||= O("span", null, "Reason or note", -1), U(O("input", {
						"onUpdate:modelValue": u[3] ||= (e) => c.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, c.notes]])])
				]),
				O("div", Do, [
					u[11] ||= O("span", null, "Add an item", -1),
					U(O("input", {
						"onUpdate:modelValue": u[4] ||= (e) => l.term = e,
						type: "search",
						class: "acc-input",
						placeholder: "Product name, SKU or barcode",
						autocomplete: "off",
						onInput: h,
						onKeydown: u[5] ||= _n(W((e) => l.options.length === 1 && g(l.options[0]), ["prevent"]), ["enter"])
					}, null, 544), [[V, l.term]]),
					l.open && l.options.length ? (N(), D("ul", Oo, [(N(!0), D(s, null, I(l.options, (e) => (N(), D("li", { key: `${e.product_id}-${e.variant_id}` }, [O("button", {
						type: "button",
						onClick: (t) => g(e)
					}, [k(L(e.name) + " ", 1), O("span", Ao, L(e.sku) + " · in stock " + L(e.stock), 1)], 8, ko)]))), 128))])) : E("", !0)
				]),
				O("div", jo, [O("table", Mo, [
					u[15] ||= O("thead", null, [O("tr", null, [
						O("th", null, "Item"),
						O("th", { class: "acc-num" }, "In stock"),
						O("th", {
							class: "acc-num",
							style: { width: "110px" }
						}, "Quantity"),
						O("th", {
							class: "acc-num",
							style: { width: "140px" }
						}, "Unit cost"),
						O("th", { class: "acc-num" }, "Total"),
						O("th", { style: { width: "40px" } })
					])], -1),
					O("tbody", null, [(N(!0), D(s, null, I(c.items, (e, t) => (N(), D("tr", { key: `${e.product_id}-${e.variant_id}` }, [
						O("td", null, [k(L(e.name) + " ", 1), O("span", No, L(e.sku), 1)]),
						O("td", Po, L(e.stock), 1),
						O("td", null, [U(O("input", {
							"onUpdate:modelValue": (t) => e.quantity = t,
							type: "number",
							min: "1",
							step: "1",
							class: "acc-input acc-num",
							"aria-label": "Quantity"
						}, null, 8, Fo), [[V, e.quantity]])]),
						O("td", null, [U(O("input", {
							"onUpdate:modelValue": (t) => e.unit_cost = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": "Unit cost"
						}, null, 8, Io), [[V, e.unit_cost]])]),
						O("td", Lo, L(R(Y)(Number(e.quantity || 0) * Number(e.unit_cost || 0))), 1),
						O("td", null, [O("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							"aria-label": "Remove item",
							onClick: (e) => c.items.splice(t, 1)
						}, " × ", 8, Ro)])
					]))), 128)), c.items.length ? E("", !0) : (N(), D("tr", zo, [...u[12] ||= [O("td", {
						colspan: "6",
						class: "acc-muted"
					}, "No items yet.", -1)]]))]),
					c.items.length ? (N(), D("tfoot", Bo, [O("tr", null, [
						u[13] ||= O("td", { colspan: "4" }, "Total", -1),
						O("td", Vo, L(R(Y)(f.value)), 1),
						u[14] ||= O("td", null, null, -1)
					])])) : E("", !0)
				])]),
				n.value ? (N(), D("p", Ho, L(n.value), 1)) : E("", !0),
				O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: a.value
				}, L(a.value ? "Saving..." : "Post purchase return"), 9, Uo)
			], 32)) : E("", !0),
			r.value ? (N(), D("p", Wo, L(r.value), 1)) : E("", !0),
			n.value && !i.value ? (N(), D("p", Go, L(n.value), 1)) : E("", !0),
			O("section", Ko, [O("div", qo, [u[16] ||= O("h2", null, "Purchase returns", -1), O("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: u[6] ||= (e) => R($)(o.value, "purchase-returns")
			}, "Export CSV")]), O("div", Jo, [O("table", {
				ref_key: "table",
				ref: o,
				class: "acc-table"
			}, [u[18] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Date"),
				O("th", null, "Number"),
				O("th", null, "Supplier"),
				O("th", null, "Items"),
				O("th", { class: "acc-num" }, "Total"),
				O("th", null, "Status"),
				O("th", { class: "acc-noprint" })
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(t.value, (e) => (N(), D("tr", { key: e.id }, [
				O("td", Yo, L(e.date), 1),
				O("td", null, [e.voucher_id ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, Xo)) : (N(), D(s, { key: 1 }, [k(L(e.number), 1)], 64))]),
				O("td", null, L(e.supplier), 1),
				O("td", null, [(N(!0), D(s, null, I(e.items, (e, t) => (N(), D("div", { key: t }, [k(L(e.quantity) + " x " + L(e.name) + " ", 1), O("span", Zo, L(e.sku), 1)]))), 128)), e.notes ? (N(), D("div", Qo, L(e.notes), 1)) : E("", !0)]),
				O("td", $o, L(R(Y)(e.total)), 1),
				O("td", null, [O("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Cancelled" : "Posted"), 3)]),
				O("td", es, [R(G).can.manage && R(G).can.stock && e.status === "posted" ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small acc-btn-danger",
					onClick: (t) => v(e)
				}, " Cancel ", 8, ts)) : E("", !0)])
			]))), 128)), t.value.length ? E("", !0) : (N(), D("tr", ns, [...u[17] ||= [O("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No purchase returns yet.", -1)]]))])], 512)])])
		]));
	}
}, is = { class: "acc-row" }, as = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, os = ["label"], ss = ["value"], cs = {
	key: 0,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, ls = ["value"], us = {
	key: 1,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "280px"
	}
}, ds = {
	key: 2,
	class: "acc-field",
	style: { width: "150px" }
}, fs = {
	class: "acc-field",
	style: { width: "150px" }
}, ps = ["disabled"], ms = {
	key: 0,
	class: "acc-message acc-message-bad"
}, hs = { class: "acc-head" }, gs = { class: "acc-muted acc-small" }, _s = { class: "acc-row acc-noprint" }, vs = {
	key: 0,
	class: "acc-table-wrap"
}, ys = { class: "acc-table" }, bs = ["onClick"], xs = { class: "acc-num" }, Ss = { class: "acc-total" }, Cs = { class: "acc-num" }, ws = ["onClick"], Ts = { class: "acc-num" }, Es = { class: "acc-total" }, Ds = ["onClick"], Os = { class: "acc-num" }, ks = { class: "acc-total" }, As = { class: "acc-num" }, js = { class: "acc-total" }, Ms = {
	key: 1,
	class: "acc-table-wrap"
}, Ns = { class: "acc-table" }, Ps = { class: "acc-group" }, Fs = { colspan: "2" }, Is = ["onClick"], Ls = { class: "acc-total" }, Rs = { class: "acc-num" }, zs = { class: "acc-total" }, Bs = { class: "acc-num" }, Vs = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Hs = {
	key: 2,
	class: "acc-table-wrap"
}, Us = { class: "acc-table" }, Ws = ["onClick"], Gs = { class: "acc-num" }, Ks = { class: "acc-num" }, qs = { class: "acc-num" }, Js = { class: "acc-num" }, Ys = { class: "acc-num" }, Xs = { key: 0 }, Zs = { class: "acc-num" }, Qs = { class: "acc-num" }, $s = { class: "acc-num" }, ec = { class: "acc-num" }, tc = { class: "acc-num" }, nc = {
	key: 3,
	class: "acc-table-wrap"
}, rc = { class: "acc-table" }, ic = { class: "acc-num" }, ac = { class: "acc-num" }, oc = { class: "acc-group" }, sc = { class: "acc-num" }, cc = { style: { "white-space": "nowrap" } }, lc = ["onClick"], uc = { class: "acc-num" }, dc = { class: "acc-num" }, fc = { class: "acc-num" }, pc = { class: "acc-num" }, mc = {
	key: 4,
	class: "acc-table-wrap"
}, hc = { class: "acc-table" }, gc = ["onClick"], _c = { class: "acc-num" }, vc = { class: "acc-num" }, yc = { class: "acc-num" }, bc = { class: "acc-num" }, xc = { key: 0 }, Sc = { class: "acc-num" }, Cc = { class: "acc-num" }, wc = { class: "acc-num" }, Tc = { class: "acc-num" }, Ec = { class: "acc-num" }, Dc = {
	class: "acc-small acc-muted",
	style: { margin: "8px 0 0" }
}, Oc = { class: "acc-table-wrap" }, kc = { class: "acc-table" }, Ac = ["onClick"], jc = { class: "acc-num" }, Mc = { class: "acc-num" }, Nc = { class: "acc-num" }, Pc = { class: "acc-table-wrap" }, Fc = { class: "acc-table" }, Ic = { class: "acc-num" }, Lc = { class: "acc-num" }, Rc = { class: "acc-num" }, zc = { key: 0 }, Bc = { class: "acc-table-wrap" }, Vc = { class: "acc-table" }, Hc = ["onClick"], Uc = { class: "acc-num" }, Wc = { class: "acc-num" }, Gc = { key: 0 }, Kc = { class: "acc-num" }, qc = { class: "acc-table-wrap" }, Jc = { class: "acc-table" }, Yc = { class: "acc-num" }, Xc = { class: "acc-tiles" }, Zc = { class: "acc-tile" }, Qc = { class: "acc-tile" }, $c = { class: "acc-tile" }, el = { class: "acc-table-wrap" }, tl = { class: "acc-table" }, nl = ["onClick"], rl = { class: "acc-num" }, il = { class: "acc-num" }, al = { class: "acc-num" }, ol = { class: "acc-num" }, sl = { key: 0 }, cl = { class: "acc-table-wrap" }, ll = { class: "acc-table" }, ul = { class: "acc-num" }, dl = { class: "acc-num" }, fl = { class: "acc-num" }, pl = {
	key: 8,
	class: "acc-table-wrap"
}, ml = { class: "acc-table" }, hl = { class: "acc-num" }, gl = { class: "acc-num" }, _l = { class: "acc-total" }, vl = { class: "acc-num" }, yl = {
	key: 9,
	class: "acc-table-wrap"
}, bl = { class: "acc-table" }, xl = { class: "acc-group" }, Sl = { style: { "white-space": "nowrap" } }, Cl = ["onClick"], wl = { colspan: "5" }, Tl = { class: "acc-num" }, El = { class: "acc-num" }, Dl = { key: 0 }, Ol = { class: "acc-num" }, kl = { class: "acc-num" }, Al = {
	__name: "Reports",
	setup(e) {
		let t = [
			{
				group: "Statements",
				name: "profit-loss",
				label: "Profit and loss",
				needs: ["range"]
			},
			{
				group: "Statements",
				name: "balance-sheet",
				label: "Balance sheet",
				needs: ["asof"]
			},
			{
				group: "Statements",
				name: "trial-balance",
				label: "Trial balance",
				needs: ["range"]
			},
			{
				group: "Cash and bank",
				name: "cash-bank",
				label: "Daily cash and bank summary",
				needs: ["range"]
			},
			{
				group: "Cash and bank",
				name: "cash-book",
				label: "Cash book",
				needs: ["range", "account"],
				kinds: ["cash"],
				endpoint: "ledger"
			},
			{
				group: "Cash and bank",
				name: "bank-book",
				label: "Bank book",
				needs: ["range", "account"],
				kinds: ["bank"],
				endpoint: "ledger"
			},
			{
				group: "Ledgers",
				name: "ledger",
				label: "Account ledger",
				needs: ["range", "account"]
			},
			{
				group: "Ledgers",
				name: "party-ledger",
				label: "Party ledger (customer, supplier, employee)",
				needs: ["range", "party"]
			},
			{
				group: "Ledgers",
				name: "day-book",
				label: "Day book",
				needs: ["range"]
			},
			{
				group: "Parties",
				name: "receivables",
				label: "Receivables (who owes you)",
				needs: ["asof"]
			},
			{
				group: "Parties",
				name: "payables",
				label: "Payables (who you owe)",
				needs: ["asof"]
			},
			{
				group: "Trading",
				name: "sales",
				label: "Sales report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "purchases",
				label: "Purchase report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "income",
				label: "Income report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "expenses",
				label: "Expense report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "tax",
				label: "Sales tax summary",
				needs: ["range"]
			}
		], n = [...new Set(t.map((e) => e.group))], r = P({
			name: "profit-loss",
			from: wn(),
			to: G.today,
			account_id: null,
			party: null
		}), i = F(null), a = F(""), o = F(""), c = F(!1), l = F(null), u = w(() => t.find((e) => e.name === r.name)), d = (e) => u.value.needs.includes(e), f = w(() => G.accounts.filter((e) => !u.value.kinds || u.value.kinds.includes(e.kind)));
		function p() {
			d("account") && !f.value.some((e) => e.id === r.account_id) && (r.account_id = f.value[0]?.id ?? null);
		}
		async function m() {
			if (o.value = "", p(), d("account") && !r.account_id) {
				o.value = "Choose an account.";
				return;
			}
			if (d("party") && !r.party) {
				o.value = "Choose a customer, supplier or employee.";
				return;
			}
			c.value = !0;
			let e = await K(`report/${u.value.endpoint || r.name}`, {
				from: d("range") ? r.from : null,
				to: r.to,
				account_id: d("account") ? r.account_id : null,
				party_type: d("party") ? r.party.type : null,
				party_id: d("party") ? r.party.id : null
			});
			c.value = !1, e.ok ? (i.value = e.data, a.value = r.name) : o.value = e.error;
		}
		function h(e) {
			r.name = e.name, Object.assign(r, e.params || {}), m();
		}
		function g(e) {
			e && h({
				name: "ledger",
				params: { account_id: e }
			});
		}
		function _(e) {
			e.id && h({
				name: "party-ledger",
				params: {
					party: {
						type: e.type,
						id: e.id,
						name: e.name
					},
					from: ""
				}
			});
		}
		let v = w(() => t.find((e) => e.name === a.value)?.label || ""), y = w(() => i.value ? i.value.as_of ? `As of ${i.value.as_of}` : i.value.from ? `${i.value.from} to ${i.value.to}` : `Up to ${i.value.to}` : ""), b = w(() => [
			"ledger",
			"cash-book",
			"bank-book",
			"party-ledger"
		].includes(a.value)), x = () => window.print();
		return M(() => {
			G.openReport ? (h(G.openReport), G.openReport = null) : m();
		}), H(() => G.openReport, (e) => {
			e && (h(e), G.openReport = null);
		}), (e, u) => (N(), D("div", null, [O("form", {
			class: "acc-card acc-noprint",
			onSubmit: W(m, ["prevent"])
		}, [O("div", is, [
			O("label", as, [u[6] ||= O("span", null, "Report", -1), U(O("select", {
				"onUpdate:modelValue": u[0] ||= (e) => r.name = e,
				class: "acc-select",
				onChange: p
			}, [(N(), D(s, null, I(n, (e) => O("optgroup", {
				key: e,
				label: e
			}, [(N(!0), D(s, null, I(t.filter((t) => t.group === e), (e) => (N(), D("option", {
				key: e.name,
				value: e.name
			}, L(e.label), 9, ss))), 128))], 8, os)), 64))], 544), [[B, r.name]])]),
			d("account") ? (N(), D("label", cs, [u[7] ||= O("span", null, "Account", -1), U(O("select", {
				"onUpdate:modelValue": u[1] ||= (e) => r.account_id = e,
				class: "acc-select"
			}, [(N(!0), D(s, null, I(f.value, (e) => (N(), D("option", {
				key: e.id,
				value: e.id
			}, L(R(X)(e)), 9, ls))), 128))], 512), [[B, r.account_id]])])) : E("", !0),
			d("party") ? (N(), D("div", us, [u[8] ||= O("span", null, "Party", -1), A(or, {
				modelValue: r.party,
				"onUpdate:modelValue": u[2] ||= (e) => r.party = e
			}, null, 8, ["modelValue"])])) : E("", !0),
			d("range") ? (N(), D("label", ds, [u[9] ||= O("span", null, "From", -1), U(O("input", {
				"onUpdate:modelValue": u[3] ||= (e) => r.from = e,
				type: "date",
				class: "acc-input"
			}, null, 512), [[V, r.from]])])) : E("", !0),
			O("label", fs, [O("span", null, L(d("asof") ? "As of" : "To"), 1), U(O("input", {
				"onUpdate:modelValue": u[4] ||= (e) => r.to = e,
				type: "date",
				class: "acc-input",
				required: ""
			}, null, 512), [[V, r.to]])]),
			O("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: c.value
			}, L(c.value ? "Working..." : "Show"), 9, ps)
		]), o.value ? (N(), D("p", ms, L(o.value), 1)) : E("", !0)], 32), i.value ? (N(), D("section", {
			key: 0,
			ref_key: "results",
			ref: l,
			class: "acc-card acc-print"
		}, [O("div", hs, [O("div", null, [O("h2", null, L(v.value), 1), O("div", gs, [
			k(L(R(G).organization) + " ", 1),
			i.value.account ? (N(), D(s, { key: 0 }, [k(" · " + L(i.value.account.code) + " " + L(i.value.account.name), 1)], 64)) : E("", !0),
			i.value.party ? (N(), D(s, { key: 1 }, [k(" · " + L(i.value.party.name), 1)], 64)) : E("", !0),
			k(" · " + L(y.value), 1)
		])]), O("div", _s, [O("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: x
		}, "Print"), O("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: u[5] ||= (e) => R($)(l.value, a.value)
		}, "Export CSV")])]), a.value === "profit-loss" ? (N(), D("div", vs, [O("table", ys, [O("tbody", null, [
			u[13] ||= O("tr", { class: "acc-group" }, [O("td", { colspan: "2" }, "Income")], -1),
			(N(!0), D(s, null, I(i.value.income, (e) => (N(), D("tr", { key: e.id }, [O("td", null, [O("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, bs)]), O("td", xs, L(R(Y)(e.amount)), 1)]))), 128)),
			O("tr", Ss, [u[10] ||= O("td", null, "Total income", -1), O("td", Cs, L(R(Y)(i.value.total_income) || "0.00"), 1)]),
			u[14] ||= O("tr", { class: "acc-group" }, [O("td", { colspan: "2" }, "Cost of goods sold")], -1),
			(N(!0), D(s, null, I(i.value.cost, (e) => (N(), D("tr", { key: e.id }, [O("td", null, [O("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, ws)]), O("td", Ts, L(R(Y)(e.amount)), 1)]))), 128)),
			O("tr", Es, [u[11] ||= O("td", null, "Gross profit", -1), O("td", { class: j(["acc-num", { "acc-neg": i.value.gross_profit < 0 }]) }, L(R(Y)(i.value.gross_profit) || "0.00"), 3)]),
			u[15] ||= O("tr", { class: "acc-group" }, [O("td", { colspan: "2" }, "Expenses")], -1),
			(N(!0), D(s, null, I(i.value.expenses, (e) => (N(), D("tr", { key: e.id }, [O("td", null, [O("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, Ds)]), O("td", Os, L(R(Y)(e.amount)), 1)]))), 128)),
			O("tr", ks, [u[12] ||= O("td", null, "Total expenses", -1), O("td", As, L(R(Y)(i.value.total_expenses) || "0.00"), 1)]),
			O("tr", js, [O("td", null, L(i.value.net_profit < 0 ? "Net loss" : "Net profit"), 1), O("td", { class: j(["acc-num", i.value.net_profit < 0 ? "acc-neg" : "acc-pos"]) }, L(R(Y)(Math.abs(i.value.net_profit)) || "0.00"), 3)])
		])])])) : a.value === "balance-sheet" ? (N(), D("div", Ms, [O("table", Ns, [O("tbody", null, [(N(!0), D(s, null, I([
			[
				"Assets",
				i.value.assets,
				i.value.total_assets
			],
			[
				"Liabilities",
				i.value.liabilities,
				i.value.total_liabilities
			],
			[
				"Owner equity",
				i.value.equity,
				i.value.total_equity
			]
		], ([e, t, n]) => (N(), D(s, { key: e }, [
			O("tr", Ps, [O("td", Fs, L(e), 1)]),
			(N(!0), D(s, null, I(t, (e) => (N(), D("tr", { key: e.name }, [O("td", null, [e.id ? (N(), D("button", {
				key: 0,
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, Is)) : (N(), D(s, { key: 1 }, [k(L(e.name), 1)], 64))]), O("td", { class: j(["acc-num", { "acc-neg": e.amount < 0 }]) }, L(R(Y)(e.amount)), 3)]))), 128)),
			O("tr", Ls, [O("td", null, "Total " + L(e.toLowerCase()), 1), O("td", Rs, L(R(Y)(n) || "0.00"), 1)])
		], 64))), 128)), O("tr", zs, [u[16] ||= O("td", null, "Liabilities plus equity", -1), O("td", Bs, L(R(Y)(i.value.total_liabilities + i.value.total_equity) || "0.00"), 1)])])]), i.value.balanced ? E("", !0) : (N(), D("p", Vs, "The two sides do not match. Check for a voucher posted outside Accounts."))])) : a.value === "trial-balance" ? (N(), D("div", Hs, [O("table", Us, [
			u[19] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Code"),
				O("th", null, "Account"),
				O("th", { class: "acc-num" }, "Opening"),
				O("th", { class: "acc-num" }, "Debit"),
				O("th", { class: "acc-num" }, "Credit"),
				O("th", { class: "acc-num" }, "Closing debit"),
				O("th", { class: "acc-num" }, "Closing credit")
			])], -1),
			O("tbody", null, [(N(!0), D(s, null, I(i.value.rows, (e) => (N(), D("tr", { key: e.id }, [
				O("td", null, L(e.code), 1),
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, L(e.name), 9, Ws)]),
				O("td", Gs, L(R(Y)(e.opening)), 1),
				O("td", Ks, L(R(Y)(e.debit)), 1),
				O("td", qs, L(R(Y)(e.credit)), 1),
				O("td", Js, L(R(Y)(e.closing_debit)), 1),
				O("td", Ys, L(R(Y)(e.closing_credit)), 1)
			]))), 128)), i.value.rows.length ? E("", !0) : (N(), D("tr", Xs, [...u[17] ||= [O("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			O("tfoot", null, [O("tr", null, [
				u[18] ||= O("td", { colspan: "2" }, "Total", -1),
				O("td", Zs, L(R(Y)(i.value.totals.opening)), 1),
				O("td", Qs, L(R(Y)(i.value.totals.debit)), 1),
				O("td", $s, L(R(Y)(i.value.totals.credit)), 1),
				O("td", ec, L(R(Y)(i.value.totals.closing_debit)), 1),
				O("td", tc, L(R(Y)(i.value.totals.closing_credit)), 1)
			])])
		])])) : b.value ? (N(), D("div", nc, [O("table", rc, [
			O("thead", null, [O("tr", null, [
				u[20] ||= O("th", null, "Date", -1),
				u[21] ||= O("th", null, "Voucher", -1),
				u[22] ||= O("th", null, "Type", -1),
				O("th", null, L(a.value === "party-ledger" ? "Account" : "Party"), 1),
				u[23] ||= O("th", null, "Details", -1),
				O("th", ic, L(a.value === "cash-book" || a.value === "bank-book" ? "Received" : "Debit"), 1),
				O("th", ac, L(a.value === "cash-book" || a.value === "bank-book" ? "Paid" : "Credit"), 1),
				u[24] ||= O("th", { class: "acc-num" }, "Balance", -1)
			])]),
			O("tbody", null, [O("tr", oc, [u[25] ||= O("td", { colspan: "7" }, "Opening balance", -1), O("td", sc, L(R(Y)(i.value.opening) || "0.00"), 1)]), (N(!0), D(s, null, I(i.value.rows, (e, t) => (N(), D("tr", { key: t }, [
				O("td", cc, L(e.date), 1),
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, lc)]),
				O("td", null, L(R(Q)(e.type)), 1),
				O("td", null, L(a.value === "party-ledger" ? e.account : e.party), 1),
				O("td", null, L(e.text), 1),
				O("td", uc, L(R(Y)(e.debit)), 1),
				O("td", dc, L(R(Y)(e.credit)), 1),
				O("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance) || "0.00"), 3)
			]))), 128))]),
			O("tfoot", null, [O("tr", null, [
				u[26] ||= O("td", { colspan: "5" }, "Closing balance", -1),
				O("td", fc, L(R(Y)(i.value.debit)), 1),
				O("td", pc, L(R(Y)(i.value.credit)), 1),
				O("td", { class: j(["acc-num", { "acc-neg": i.value.closing < 0 }]) }, L(R(Y)(i.value.closing) || "0.00"), 3)
			])])
		]), u[27] ||= O("p", {
			class: "acc-small acc-muted",
			style: { margin: "8px 0 0" }
		}, " A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe). ", -1)])) : a.value === "receivables" || a.value === "payables" ? (N(), D("div", mc, [O("table", hc, [
			O("thead", null, [O("tr", null, [
				O("th", null, L(a.value === "receivables" ? "Customer" : "Supplier"), 1),
				u[28] ||= O("th", { class: "acc-num" }, "0-30 days", -1),
				u[29] ||= O("th", { class: "acc-num" }, "31-60", -1),
				u[30] ||= O("th", { class: "acc-num" }, "61-90", -1),
				u[31] ||= O("th", { class: "acc-num" }, "Over 90", -1),
				u[32] ||= O("th", { class: "acc-num" }, "Balance", -1)
			])]),
			O("tbody", null, [(N(!0), D(s, null, I(i.value.rows, (e, t) => (N(), D("tr", { key: t }, [
				O("td", null, [e.id ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, gc)) : (N(), D(s, { key: 1 }, [k(L(e.name), 1)], 64))]),
				O("td", _c, L(R(Y)(e.b0)), 1),
				O("td", vc, L(R(Y)(e.b30)), 1),
				O("td", yc, L(R(Y)(e.b60)), 1),
				O("td", bc, L(R(Y)(e.b90)), 1),
				O("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance)), 3)
			]))), 128)), i.value.rows.length ? E("", !0) : (N(), D("tr", xc, [...u[33] ||= [O("td", {
				colspan: "6",
				class: "acc-muted"
			}, "Nothing outstanding.", -1)]]))]),
			O("tfoot", null, [O("tr", null, [
				u[34] ||= O("td", null, "Total", -1),
				O("td", Sc, L(R(Y)(i.value.totals.b0)), 1),
				O("td", Cc, L(R(Y)(i.value.totals.b30)), 1),
				O("td", wc, L(R(Y)(i.value.totals.b60)), 1),
				O("td", Tc, L(R(Y)(i.value.totals.b90)), 1),
				O("td", Ec, L(R(Y)(i.value.totals.balance) || "0.00"), 1)
			])])
		]), O("p", Dc, " A negative balance is an advance: " + L(a.value === "receivables" ? "the customer paid more than billed" : "you paid more than billed") + ". ", 1)])) : a.value === "cash-bank" ? (N(), D(s, { key: 5 }, [
			O("div", Oc, [O("table", kc, [u[35] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Account"),
				O("th", { class: "acc-num" }, "Opening"),
				O("th", { class: "acc-num" }, "Received"),
				O("th", { class: "acc-num" }, "Paid"),
				O("th", { class: "acc-num" }, "Closing")
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(i.value.accounts, (e) => (N(), D("tr", { key: e.id }, [
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, L(e.code) + " " + L(e.name), 9, Ac)]),
				O("td", jc, L(R(Y)(e.opening) || "0.00"), 1),
				O("td", Mc, L(R(Y)(e.received)), 1),
				O("td", Nc, L(R(Y)(e.paid)), 1),
				O("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128))])])]),
			u[38] ||= O("h3", null, "Day by day (all cash and bank accounts)", -1),
			O("div", Pc, [O("table", Fc, [u[37] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Date"),
				O("th", { class: "acc-num" }, "Opening"),
				O("th", { class: "acc-num" }, "Received"),
				O("th", { class: "acc-num" }, "Paid"),
				O("th", { class: "acc-num" }, "Closing")
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(i.value.days, (e) => (N(), D("tr", { key: e.date }, [
				O("td", null, L(e.date), 1),
				O("td", Ic, L(R(Y)(e.opening) || "0.00"), 1),
				O("td", Lc, L(R(Y)(e.received)), 1),
				O("td", Rc, L(R(Y)(e.paid)), 1),
				O("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128)), i.value.days.length ? E("", !0) : (N(), D("tr", zc, [...u[36] ||= [O("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No cash or bank movement in this period.", -1)]]))])])])
		], 64)) : a.value === "income" || a.value === "expenses" ? (N(), D(s, { key: 6 }, [
			O("div", Bc, [O("table", Vc, [
				u[42] ||= O("thead", null, [O("tr", null, [
					O("th", null, "Account"),
					O("th", { class: "acc-num" }, "Amount"),
					O("th", { class: "acc-num" }, "Share")
				])], -1),
				O("tbody", null, [(N(!0), D(s, null, I(i.value.rows, (e) => (N(), D("tr", { key: e.id }, [
					O("td", null, [O("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, L(e.code) + " " + L(e.name), 9, Hc)]),
					O("td", Uc, L(R(Y)(e.amount)), 1),
					O("td", Wc, L(i.value.total ? `${Math.round(e.amount / i.value.total * 100)}%` : ""), 1)
				]))), 128)), i.value.rows.length ? E("", !0) : (N(), D("tr", Gc, [...u[39] ||= [O("td", {
					colspan: "3",
					class: "acc-muted"
				}, "Nothing in this period.", -1)]]))]),
				O("tfoot", null, [O("tr", null, [
					u[40] ||= O("td", null, "Total", -1),
					O("td", Kc, L(R(Y)(i.value.total) || "0.00"), 1),
					u[41] ||= O("td", null, null, -1)
				])])
			])]),
			u[44] ||= O("h3", null, "By month", -1),
			O("div", qc, [O("table", Jc, [u[43] ||= O("thead", null, [O("tr", null, [O("th", null, "Month"), O("th", { class: "acc-num" }, "Amount")])], -1), O("tbody", null, [(N(!0), D(s, null, I(i.value.months, (e) => (N(), D("tr", { key: e.month }, [O("td", null, L(e.month), 1), O("td", Yc, L(R(Y)(e.amount)), 1)]))), 128))])])])
		], 64)) : a.value === "sales" || a.value === "purchases" ? (N(), D(s, { key: 7 }, [
			O("div", Xc, [
				O("div", Zc, [O("span", null, L(a.value === "sales" ? "Sales" : "Purchases") + " (" + L(i.value.count) + ")", 1), O("strong", null, L(R(J)(i.value.gross)), 1)]),
				O("div", Qc, [u[45] ||= O("span", null, "Returns", -1), O("strong", null, L(R(J)(i.value.returns)), 1)]),
				O("div", $c, [u[46] ||= O("span", null, "Net", -1), O("strong", null, L(R(J)(i.value.net)), 1)])
			]),
			O("h3", null, "By " + L(a.value === "sales" ? "customer" : "supplier"), 1),
			O("div", el, [O("table", tl, [O("thead", null, [O("tr", null, [
				O("th", null, L(a.value === "sales" ? "Customer" : "Supplier"), 1),
				u[47] ||= O("th", { class: "acc-num" }, "Bills", -1),
				u[48] ||= O("th", { class: "acc-num" }, "Amount", -1),
				u[49] ||= O("th", { class: "acc-num" }, "Returns", -1),
				u[50] ||= O("th", { class: "acc-num" }, "Net", -1)
			])]), O("tbody", null, [(N(!0), D(s, null, I(i.value.rows, (e, t) => (N(), D("tr", { key: t }, [
				O("td", null, [e.id ? (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, nl)) : (N(), D(s, { key: 1 }, [k(L(e.name), 1)], 64))]),
				O("td", rl, L(e.count), 1),
				O("td", il, L(R(Y)(e.gross)), 1),
				O("td", al, L(R(Y)(e.returns)), 1),
				O("td", ol, L(R(Y)(e.net)), 1)
			]))), 128)), i.value.rows.length ? E("", !0) : (N(), D("tr", sl, [...u[51] ||= [O("td", {
				colspan: "5",
				class: "acc-muted"
			}, "Nothing in this period.", -1)]]))])])]),
			u[53] ||= O("h3", null, "By day", -1),
			O("div", cl, [O("table", ll, [u[52] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Date"),
				O("th", { class: "acc-num" }, "Amount"),
				O("th", { class: "acc-num" }, "Returns"),
				O("th", { class: "acc-num" }, "Net")
			])], -1), O("tbody", null, [(N(!0), D(s, null, I(i.value.days, (e) => (N(), D("tr", { key: e.date }, [
				O("td", null, L(e.date), 1),
				O("td", ul, L(R(Y)(e.gross)), 1),
				O("td", dl, L(R(Y)(e.returns)), 1),
				O("td", fl, L(R(Y)(e.net)), 1)
			]))), 128))])])])
		], 64)) : a.value === "tax" ? (N(), D("div", pl, [O("table", ml, [O("tbody", null, [
			O("tr", null, [u[54] ||= O("td", null, "Tax charged on sales", -1), O("td", hl, L(R(Y)(i.value.output) || "0.00"), 1)]),
			O("tr", null, [u[55] ||= O("td", null, "Tax paid on purchases", -1), O("td", gl, L(R(Y)(i.value.input) || "0.00"), 1)]),
			O("tr", _l, [O("td", null, L(i.value.payable < 0 ? "Refundable" : "Payable"), 1), O("td", vl, L(R(Y)(Math.abs(i.value.payable)) || "0.00"), 1)])
		])])])) : a.value === "day-book" ? (N(), D("div", yl, [O("table", bl, [
			u[60] ||= O("thead", null, [O("tr", null, [
				O("th", null, "Date"),
				O("th", null, "Voucher"),
				O("th", null, "Account"),
				O("th", null, "Party"),
				O("th", null, "Details"),
				O("th", { class: "acc-num" }, "Debit"),
				O("th", { class: "acc-num" }, "Credit")
			])], -1),
			O("tbody", null, [(N(!0), D(s, null, I(i.value.rows, (e) => (N(), D(s, { key: e.id }, [O("tr", xl, [
				O("td", Sl, L(e.date), 1),
				O("td", null, [O("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.id
				}, L(e.number), 9, Cl)]),
				O("td", wl, [k(L(R(Q)(e.type)), 1), e.narration ? (N(), D(s, { key: 0 }, [k(" · " + L(e.narration), 1)], 64)) : E("", !0)])
			]), (N(!0), D(s, null, I(e.lines, (t, n) => (N(), D("tr", { key: `${e.id}-${n}` }, [
				u[56] ||= O("td", null, null, -1),
				u[57] ||= O("td", null, null, -1),
				O("td", null, L(t.account), 1),
				O("td", null, L(t.party), 1),
				O("td", null, L(t.memo), 1),
				O("td", Tl, L(R(Y)(t.debit)), 1),
				O("td", El, L(R(Y)(t.credit)), 1)
			]))), 128))], 64))), 128)), i.value.rows.length ? E("", !0) : (N(), D("tr", Dl, [...u[58] ||= [O("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			O("tfoot", null, [O("tr", null, [
				u[59] ||= O("td", { colspan: "5" }, "Total", -1),
				O("td", Ol, L(R(Y)(i.value.total)), 1),
				O("td", kl, L(R(Y)(i.value.total)), 1)
			])])
		])])) : E("", !0)], 512)) : E("", !0)]));
	}
}, jl = { class: "acc-grid" }, Ml = { class: "acc-field" }, Nl = { class: "acc-field" }, Pl = ["value"], Fl = { class: "acc-field" }, Il = ["value"], Ll = { class: "acc-field" }, Rl = ["value"], zl = ["onUpdate:modelValue"], Bl = { class: "acc-card" }, Vl = ["disabled"], Hl = ["disabled"], Ul = {
	__name: "Settings",
	setup(e) {
		let t = [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December"
		], n = [
			["sales", "Sales (orders and counter sales)"],
			["payments", "Customer payments and refunds"],
			["purchases", "Goods received on purchase orders"],
			["returns", "Sales returns"],
			["adjustments", "Stock corrections, damage and loss"]
		], r = P({
			lock_date: G.settings.lock_date || "",
			fiscal_start_month: G.settings.fiscal_start_month || 7,
			auto: { ...G.settings.auto },
			cash_account_id: G.settings.cash_account_id || null,
			bank_account_id: G.settings.bank_account_id || null
		}), i = F(null), a = F(""), o = (e, t) => {
			i.value = {
				ok: e,
				text: t
			};
		};
		async function c() {
			let e = await q("settings", {
				...r,
				lock_date: r.lock_date || null
			});
			e.ok ? (G.settings = e.data.settings, o(!0, "Settings saved.")) : o(!1, e.error);
		}
		async function l() {
			a.value = "sync";
			let e = await q("sync");
			if (a.value = "", !e.ok) {
				o(!1, e.error);
				return;
			}
			let t = e.data.read;
			o(!0, `Checked ${t.order} sales, ${t.payment} payments, ${t.purchase_order} purchase orders, ${t.return} returns and ${t.adjustment} stock adjustments. Their vouchers are up to date.`);
		}
		async function u() {
			a.value = "stock";
			let e = await q("opening-stock");
			a.value = "", e.ok ? o(!0, e.data.posted ? `Inventory account changed by ${J(e.data.difference)} to match stock worth ${J(e.data.stock_value)}.` : `Inventory already matches the stock value of ${J(e.data.stock_value)}.`) : o(!1, e.error);
		}
		return (e, o) => (N(), D("div", null, [
			i.value ? (N(), D("p", {
				key: 0,
				class: j(["acc-message", i.value.ok ? "acc-message-ok" : "acc-message-bad"])
			}, L(i.value.text), 3)) : E("", !0),
			O("form", {
				class: "acc-card",
				onSubmit: W(c, ["prevent"])
			}, [
				o[10] ||= O("h2", null, "Books", -1),
				O("div", jl, [
					O("label", Ml, [o[4] ||= O("span", null, "Books closed up to (nothing can be posted or voided on or before this date)", -1), U(O("input", {
						"onUpdate:modelValue": o[0] ||= (e) => r.lock_date = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, r.lock_date]])]),
					O("label", Nl, [o[5] ||= O("span", null, "Financial year starts in", -1), U(O("select", {
						"onUpdate:modelValue": o[1] ||= (e) => r.fiscal_start_month = e,
						class: "acc-select"
					}, [(N(), D(s, null, I(t, (e, t) => O("option", {
						key: e,
						value: t + 1
					}, L(e), 9, Pl)), 64))], 512), [[
						B,
						r.fiscal_start_month,
						void 0,
						{ number: !0 }
					]])]),
					O("label", Fl, [o[7] ||= O("span", null, "Cash sales go into", -1), U(O("select", {
						"onUpdate:modelValue": o[2] ||= (e) => r.cash_account_id = e,
						class: "acc-select"
					}, [o[6] ||= O("option", { value: null }, "Cash in hand (default)", -1), (N(!0), D(s, null, I(R(Z)((e) => e.kind === "cash"), (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Il))), 128))], 512), [[B, r.cash_account_id]])]),
					O("label", Ll, [o[9] ||= O("span", null, "Card, transfer and cheque payments go into", -1), U(O("select", {
						"onUpdate:modelValue": o[3] ||= (e) => r.bank_account_id = e,
						class: "acc-select"
					}, [o[8] ||= O("option", { value: null }, "Bank account (default)", -1), (N(!0), D(s, null, I(R(Z)((e) => e.kind === "bank"), (e) => (N(), D("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Rl))), 128))], 512), [[B, r.bank_account_id]])])
				]),
				o[11] ||= O("h3", null, "Post automatically", -1),
				(N(), D(s, null, I(n, ([e, t]) => O("label", {
					key: e,
					style: {
						display: "flex",
						gap: "8px",
						"align-items": "center",
						"margin-top": "6px"
					}
				}, [U(O("input", {
					"onUpdate:modelValue": (t) => r.auto[e] = t,
					type: "checkbox"
				}, null, 8, zl), [[z, r.auto[e]]]), O("span", null, L(t), 1)])), 64)),
				o[12] ||= O("div", {
					class: "acc-row",
					style: { "margin-top": "16px" }
				}, [O("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save settings")], -1)
			], 32),
			O("section", Bl, [
				o[13] ||= O("h2", null, "Catch up", -1),
				o[14] ||= O("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts vouchers for sales, payments, purchases, returns and stock corrections that have none yet, for example records made before Accounts was switched on. Safe to run again. ", -1),
				O("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: l
				}, L(a.value === "sync" ? "Working..." : "Post missing vouchers"), 9, Vl),
				o[15] ||= O("h3", null, "Opening stock", -1),
				o[16] ||= O("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Sets the Inventory account to what the stock on hand is worth at purchase price, against Opening balance equity. Use it once when you start, after products and their costs are entered. ", -1),
				O("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: u
				}, L(a.value === "stock" ? "Working..." : "Match inventory to stock value"), 9, Hl)
			])
		]));
	}
}, Wl = { class: "acc-dialog acc-print" }, Gl = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Kl = {
	key: 1,
	class: "acc-muted"
}, ql = { class: "acc-head" }, Jl = { class: "acc-badge" }, Yl = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Xl = { class: "acc-grid" }, Zl = { key: 0 }, Ql = { key: 1 }, $l = {
	key: 0,
	style: { margin: "12px 0 0" }
}, eu = {
	key: 1,
	class: "acc-message acc-message-bad"
}, tu = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, nu = { class: "acc-table" }, ru = { class: "acc-num" }, iu = { class: "acc-num" }, au = { class: "acc-num" }, ou = { class: "acc-num" }, su = {
	key: 2,
	class: "acc-muted acc-small",
	style: { "margin-top": "12px" }
}, cu = {
	key: 3,
	class: "acc-noprint",
	style: { "margin-top": "16px" }
}, lu = {
	key: 1,
	class: "acc-row"
}, uu = {
	class: "acc-field",
	style: { flex: "1" }
}, du = {
	__name: "VoucherDialog",
	setup(e) {
		let t = F(null), n = F(""), r = F(""), i = F(!1);
		async function a() {
			t.value = null, n.value = "";
			let e = await K(`vouchers/${G.openVoucher}`);
			e.ok ? t.value = e.data : n.value = e.error;
		}
		async function o() {
			if (!r.value.trim()) {
				n.value = "Write the reason for voiding.";
				return;
			}
			let e = await q(`vouchers/${t.value.id}/void`, { reason: r.value });
			e.ok ? (t.value = e.data.voucher, i.value = !1, r.value = "", n.value = "", G.voucherChanged = Date.now()) : n.value = e.error;
		}
		function c() {
			G.openVoucher = null;
		}
		let l = () => window.print();
		return M(a), H(() => G.openVoucher, (e) => e && a()), (e, a) => (N(), D("div", {
			class: "acc-overlay",
			role: "dialog",
			"aria-modal": "true",
			onClick: W(c, ["self"])
		}, [O("div", Wl, [
			n.value ? (N(), D("p", Gl, L(n.value), 1)) : E("", !0),
			!t.value && !n.value ? (N(), D("p", Kl, "Loading...")) : E("", !0),
			t.value ? (N(), D(s, { key: 2 }, [
				O("div", ql, [O("h2", null, [
					k(L(t.value.number) + " ", 1),
					O("span", Jl, L(R(Q)(t.value.type)), 1),
					t.value.status === "void" ? (N(), D("span", Yl, "Void")) : E("", !0)
				]), O("div", { class: "acc-row acc-noprint" }, [O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: l
				}, "Print"), O("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: c
				}, "Close")])]),
				O("div", Xl, [
					O("div", null, [
						a[3] ||= O("span", { class: "acc-muted acc-small" }, "Date", -1),
						a[4] ||= O("br", null, null, -1),
						k(L(t.value.date), 1)
					]),
					O("div", null, [
						a[5] ||= O("span", { class: "acc-muted acc-small" }, "Amount", -1),
						a[6] ||= O("br", null, null, -1),
						k(L(R(J)(t.value.amount)), 1)
					]),
					t.value.payee ? (N(), D("div", Zl, [
						a[7] ||= O("span", { class: "acc-muted acc-small" }, "Party", -1),
						a[8] ||= O("br", null, null, -1),
						k(L(t.value.payee), 1)
					])) : E("", !0),
					t.value.reference ? (N(), D("div", Ql, [
						a[9] ||= O("span", { class: "acc-muted acc-small" }, "Reference", -1),
						a[10] ||= O("br", null, null, -1),
						k(L(t.value.reference), 1)
					])) : E("", !0)
				]),
				t.value.narration ? (N(), D("p", $l, L(t.value.narration), 1)) : E("", !0),
				t.value.void_reason ? (N(), D("p", eu, "Void: " + L(t.value.void_reason), 1)) : E("", !0),
				O("div", tu, [O("table", nu, [
					a[12] ||= O("thead", null, [O("tr", null, [
						O("th", null, "Account"),
						O("th", null, "Party"),
						O("th", null, "Note"),
						O("th", { class: "acc-num" }, "Debit"),
						O("th", { class: "acc-num" }, "Credit")
					])], -1),
					O("tbody", null, [(N(!0), D(s, null, I(t.value.lines, (e, t) => (N(), D("tr", { key: t }, [
						O("td", null, L(e.account), 1),
						O("td", null, L(e.party), 1),
						O("td", null, L(e.memo), 1),
						O("td", ru, L(R(Y)(e.debit)), 1),
						O("td", iu, L(R(Y)(e.credit)), 1)
					]))), 128))]),
					O("tfoot", null, [O("tr", null, [
						a[11] ||= O("td", { colspan: "3" }, "Total", -1),
						O("td", au, L(R(Y)(t.value.amount)), 1),
						O("td", ou, L(R(Y)(t.value.amount)), 1)
					])])
				])]),
				t.value.source_type ? (N(), D("p", su, " This voucher belongs to another record (a sale, purchase, asset or purchase return) and follows it. Change or cancel that record instead. ")) : R(G).can.manage && t.value.status === "posted" ? (N(), D("div", cu, [i.value ? (N(), D("div", lu, [
					O("label", uu, [a[13] ||= O("span", null, "Reason for voiding", -1), U(O("input", {
						"onUpdate:modelValue": a[1] ||= (e) => r.value = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, r.value]])]),
					O("button", {
						type: "button",
						class: "acc-btn acc-btn-danger",
						onClick: o
					}, "Void"),
					O("button", {
						type: "button",
						class: "acc-btn",
						onClick: a[2] ||= (e) => i.value = !1
					}, "Keep")
				])) : (N(), D("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger acc-btn-small",
					onClick: a[0] ||= (e) => i.value = !0
				}, " Void this voucher "))])) : E("", !0)
			], 64)) : E("", !0)
		])]));
	}
}, fu = { class: "acc" }, pu = {
	key: 0,
	class: "acc-message acc-message-bad"
}, mu = {
	class: "acc-nav",
	"aria-label": "Accounts sections"
}, hu = ["aria-current", "onClick"], gu = {
	key: 2,
	class: "acc-muted"
}, _u = {
	__name: "Accounts",
	props: {
		title: {
			type: String,
			default: "Accounts"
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
		G.dataUrl = i.dataUrl, G.actionUrl = i.actionUrl, G.currency = i.currency, G.organization = i.organization;
		let a = w(() => [
			{
				name: "overview",
				label: "Overview"
			},
			{
				name: "vouchers",
				label: "Vouchers"
			},
			{
				name: "expenses",
				label: "Expenses"
			},
			{
				name: "purchase-returns",
				label: "Purchase returns"
			},
			{
				name: "assets",
				label: "Assets"
			},
			{
				name: "employees",
				label: "Employees"
			},
			{
				name: "chart",
				label: "Accounts and banks"
			},
			{
				name: "reports",
				label: "Reports"
			},
			...G.can.manage ? [{
				name: "settings",
				label: "Settings"
			}] : []
		]), o = F("overview"), c = F("");
		function l() {
			let e = window.location.hash.replace(/^#\/?/, "");
			o.value = a.value.some((t) => t.name === e) ? e : "overview";
		}
		function u(e) {
			o.value = e, window.history.replaceState(null, "", `#${e}`);
		}
		function d(e) {
			G.openReport = e, u("reports");
		}
		return M(async () => {
			let e = await Sn();
			e.ok || (c.value = e.error), l(), window.addEventListener("hashchange", l);
		}), at(() => window.removeEventListener("hashchange", l)), (i, l) => (N(), D(s, null, [A(R(r), { title: e.title }, null, 8, ["title"]), A(R(t), null, {
			default: hn(() => [O("div", fu, [
				A(R(n), {
					title: "Accounts",
					description: "Vouchers, cash and bank, parties, and the books up to the balance sheet."
				}),
				c.value ? (N(), D("p", pu, L(c.value), 1)) : E("", !0),
				R(G).ready ? (N(), D(s, { key: 1 }, [
					O("nav", mu, [(N(!0), D(s, null, I(a.value, (e) => (N(), D("button", {
						key: e.name,
						type: "button",
						class: j(["acc-tab", { "acc-tab-on": o.value === e.name }]),
						"aria-current": o.value === e.name ? "page" : void 0,
						onClick: (t) => u(e.name)
					}, L(e.label), 11, hu))), 128))]),
					o.value === "overview" ? (N(), T($n, {
						key: 0,
						onReport: d,
						onGo: u
					})) : o.value === "vouchers" ? (N(), T(ri, { key: "all" })) : o.value === "expenses" ? (N(), T(ri, {
						key: "expense",
						preset: "expense"
					})) : o.value === "purchase-returns" ? (N(), T(rs, { key: 3 })) : o.value === "assets" ? (N(), T(Ta, { key: 4 })) : o.value === "employees" ? (N(), T(yo, {
						key: 5,
						onReport: d
					})) : o.value === "chart" ? (N(), T(Pi, {
						key: 6,
						onReport: d
					})) : o.value === "reports" ? (N(), T(Al, { key: 7 })) : o.value === "settings" ? (N(), T(Ul, { key: 8 })) : E("", !0),
					R(G).openVoucher ? (N(), T(du, { key: 9 })) : E("", !0)
				], 64)) : c.value ? E("", !0) : (N(), D("p", gu, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/accounts/ui/src/main.js
function vu(e) {
	e.i18n.addMessages("en", { title: "Accounts" }), e.registerPage("Accounts", _u);
}
export { vu as default };
