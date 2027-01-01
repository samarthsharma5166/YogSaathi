import axios from "axios";
const token = process.env.WHASTAPP_API
export const sendRegistrationConfirmation = (number, date, name, refferalCode, referralPoints) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_trial_confirmation__session_access_details",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": date
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${referralPoints}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log("sendRegistrationConfirmation", response)
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const sendRegistrationConfirmationStep2 = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "registration_confirmation__batch_details",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log("Message sent sendRegistrationConfirmationStep2:", response);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const sendRegistrationConfirmationStep3 = (number, name, date, refferalCode, referralPoints) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "intimation_first_class",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": date
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${referralPoints}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log("sendRegistrationConfirmation3", response);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const reffaralInformation = (number, inviter, invitee) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "referral_update__account_note_added",
        language: "en",
        phoneNumber: number,
        customer_name: inviter,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": inviter
                    },
                    {
                        "type": "text",
                        "text": invitee
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const session_reminder__orientation_for_free_trial = (number, name, date, time, sessionLink) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "session_reminder__orientation_for_free_trial",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": date
                    },
                    {
                        "type": "text",
                        "text": time
                    },
                    {
                        "type": "text",
                        "text": `${sessionLink}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

// export const class_reminder = (number, name, link, focusArea) =>{
export const class_reminder = (number, name, focusArea, refferalCode, referralPoints) => {

    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "class_reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": focusArea
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${referralPoints}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const your_weekly_yoga_schedule__access_details = (number, name, monday, tuesday, wednesday, thursday, friday, saturday, sunday, refferalCode, refferalCount) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "your_weekly_yoga_schedule__access_details",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": monday
                    },
                    {
                        "type": "text",
                        "text": tuesday
                    },
                    {
                        "type": "text",
                        "text": wednesday
                    },
                    {
                        "type": "text",
                        "text": thursday
                    },
                    {
                        "type": "text",
                        "text": friday
                    },
                    {
                        "type": "text",
                        "text": saturday
                    },
                    {
                        "type": "text",
                        "text": sunday
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${refferalCount}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const join_session__mark_attendance = (number, name, refferalCode, refferalCount) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "join_session__mark_attendance",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${refferalCount}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const session_reminder = (number, name, date, time, sessionLink) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "session_reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": date
                    },
                    {
                        "type": "text",
                        "text": time
                    },
                    {
                        "type": "text",
                        "text": `${sessionLink}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const giftwellness_yogsaathi = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "giftwellness_yogsaathi",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/price`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const yoga_subscription_offer = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_subscription_offer",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const weekly_attendance_status__yogsaathi_sessions = (number, name, mon, tue, wed, thr, fri, sat, sun) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "weekly_attendance_status__yogsaathi_sessions",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": mon
                    },
                    {
                        "type": "text",
                        "text": tue
                    },
                    {
                        "type": "text",
                        "text": wed
                    },
                    {
                        "type": "text",
                        "text": thr
                    },
                    {
                        "type": "text",
                        "text": fri
                    },
                    {
                        "type": "text",
                        "text": sat
                    },
                    {
                        "type": "text",
                        "text": sun
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const share_wellness_14_days_of_free_yoga = (number, name, referral_code, referral_count) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "share_wellness_14daysfreeyoga",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/auth/register?ref=${referral_code}&refferal_count=${referral_count}&name=${name}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const invoice_subscription_plan = (number, name, fileName) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "invoice_subscription_plan",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.BASE_URL_INVOICE}/api/invoices/${fileName}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const subscription_invitation = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "subscription_invitation",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/price`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const your_yogsaathi_otp_for_login = (number, name, otp) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "your_yogsaathi_otp_for_login",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": otp
                    }
                ]
            },
            {
                "type": "button",
                "sub_type": "url",
                "index": "0",
                "parameters": [
                    {
                        "type": "text",
                        "text": otp
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const vijayadashami_greetings = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "vijayadashami_greetings",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const vijaydashmi_greetings_and_referrals = (number, name, referral_code, referral_count) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "vijaydashmi_greetings_and_referrals",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/auth/register?ref=${referral_code}&refferal_count=${referral_count}&name=${name}`
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const yoga_trial_midway_update__reminder = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_trial_midway_update__reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const yogsaathi_contact_detail = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yogsaathi_contact_detail",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const festival_greetings = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "festival_greetings",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const yoga_offer_reminder = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_offer_reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const yogsaathi_communication_channels = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yogsaathi_communication_channels",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}



export const free_online_yoga_trial_reminder = (number, name) => {

    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "free_online_yoga_trial_reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}


export const yoga_class_time_details_as_per_ist = (number, name) => {

    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_class_time_details_as_per_ist",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}


export const yoga_trial_participation_reminder = (number, name, Link) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "yoga_trial_participation_reminder",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": Link
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}


export const days_yoga_trial_intimation_hindi = (number, name, link) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "21_days_yoga_trial_intimation_hindi",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": link
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const world_meditation_day_greetings = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "world_meditation_day_greetings",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

export const festival_greetings_christmas_new_year = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "festival_greetings_christmas_new_year",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}


export const online_free_yoga_trial__joining_details = (number, name, link) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "online_free_yoga_trial__joining_details",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": link
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });

}

const CLASS_REMINDER_DATE_IMAGES = {
    "30/12/2026": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.16.12_1798531987062.jpeg",
    "31/12/2026": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.17.48_1798532159696.jpeg",
    "01/01/2027": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.17.48_1798532159696.jpeg",
    "02/01/2027": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.18.12_1798532246583.jpeg",
    "03/01/2027": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.23.53_1798532309273.jpeg",
};

// number, name, link, focusArea
export const class_reminder_free_yoga_for_all = (number, name, focusArea, refferalCode, referralPoints,date) => {
    const image = CLASS_REMINDER_DATE_IMAGES[date];
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "class_reminder_free_yoga_for_all",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": image || "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    },
                    {
                        "type": "text",
                        "text": `${process.env.CLASS_BASE_URL}/class/join?ref=${refferalCode}_${referralPoints}`
                    },
                    {
                        "type": "text",
                        "text": focusArea
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}

export const subscription_plan_new_year_offer = (number, name) => {
    axios.post("https://backend.chatmitra.com/api/client/send_template", {
        templateName: "subscription_plan_new_year_offer",
        language: "en",
        phoneNumber: number,
        customer_name: name,
        components: [
            {
                "type": "header",
                "parameters": [
                    {
                        "type": "image",
                        "image": {
                            "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                        }
                    }
                ]
            },
            {
                "type": "body",
                "parameters": [
                    {
                        "type": "text",
                        "text": name
                    }
                ]
            }
        ]
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error("Error:", error);
    });
}


export const payment_confirmation = (number, name, amount) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "payment_confirmation",
                language: "en",
                components: [
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": JSON.stringify(amount)
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("payment_confirmation success:", response.data);
    }).catch(error => {
        console.error("payment_confirmation error:", error.response?.data || error.message);
    });
}


export const yoga_training_1ram = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_training_1ram",
                language: "en",
                components: [
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yoga_training_1ram success:", response.data);
    }).catch(error => {
        console.error("yoga_training_1ram error:", error.response?.data || error.message);
    });
}

export const yoga_training_2 = (number, name) => {
    // axios.post("https://backend.chatmitra.com/developer/api/send_message", {
    //     recipient_mobile_number: number,
    //     messages: [{
    //         kind: "template",
    //         template: {
    //             name: "yoga_training_2",
    //             language: "en",
    //             components: [
    //                 {
    //                     "type": "body",
    //                     "parameters": [
    //                         {
    //                             "type": "text",
    //                             "text": name
    //                         }
    //                     ]
    //                 }
    //             ]
    //         }
    //     }],
    //     customer_name: name
    // }, {
    //     headers: {
    //         "Content-Type": "application/json",
    //         "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
    //     }
    // })

    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_training_2",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "document",
                                "document": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/documents/YogSaathi_Panambi_Complete_Text_Brochure%20%28f%29_1770733094323.pdf",
                                    "filename": "YogSaathi_Panambi_Complete_Text_Brochure (f)_1770733094323.pdf"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yoga_training_2 success:", response.data);
    }).catch(error => {
        console.error("yoga_training_2 error:", error.response?.data || error.message);
    });
}


export const yoga_trail_intimation_ = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_trail_intimation_",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yoga_trail_intimation_ success:", response.data);
    }).catch(error => {
        console.error("yoga_trail_intimation_ error:", error.response?.data || error.message);
    });
}

export const yogsaathi_payment_link_share = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yogsaathi_payment_link_share",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yogsaathi_payment_link_share success:", response.data);
    }).catch(error => {
        console.error("yogsaathi_payment_link_share error:", error.response?.data || error.message);
    });
}

export const yogsaathi_training_brochure_share = (number, name) => {
    // axios.post("https://backend.chatmitra.com/developer/api/send_message", {
    //     recipient_mobile_number: number,
    //     messages: [{
    //         kind: "template",
    //         template: {
    //             name: "yogsaathi_training_brochure_share",
    //             language: "en",
    //             components: [
    //                 {
    //                     "type": "header",
    //                     "parameters": [
    //                         {
    //                             "type": "document",
    //                             "document": {
    //                                 "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/documents/RetreatLatest_1775901524538.pdf",
    //                                 "filename": "RetreatLatest_1775901524538.pdf"
    //                             }
    //                         }
    //                     ]
    //                 },
    //                 {
    //                     "type": "body",
    //                     "parameters": [
    //                         {
    //                             "type": "text",
    //                             "text": name
    //                         }
    //                     ]
    //                 }
    //             ]
    //         }
    //     }],
    //     customer_name: name
    // }, {
    //     headers: {
    //         "Content-Type": "application/json",
    //         "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
    //     }
    // })

    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yogsaathi_training_brochure_share",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "document",
                                "document": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/documents/fff_1777774153981.pdf",
                                    "filename": "fff_1777774153981.pdf"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yogsaathi_training_brochure_share success:", response.data);
    }).catch(error => {
        console.error("yogsaathi_training_brochure_share error:", error.response?.data || error.message);
    });
}

export const yoga_trial_enrolment = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_trial_enrolment",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yoga_trial_enrolment success:", response.data);
    }).catch(error => {
        console.error("yoga_trial_enrolment error:", error.response?.data || error.message);
    });
}

export const opi = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "opi",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("opi success:", response.data);
    }).catch(error => {
        console.error("opi error:", error.response?.data || error.message);
    });
}

export const yogsaathi_group_access_update = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yogsaathi_group_access_update",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yogsaathi_group_access_update success:", response.data);
    }).catch(error => {
        console.error("yogsaathi_group_access_update error:", error.response?.data || error.message);
    });
}

export const inputs = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "inputs",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("inputs success:", response.data);
    }).catch(error => {
        console.error("inputs error:", error.response?.data || error.message);
    });
}

export const retreat_info_brochure = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "retreat_info_brochure",
                language: "en",
                components: []
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("retreat_info_brochure success:", response.data);
    }).catch(error => {
        console.error("retreat_info_brochure error:", error.response?.data || error.message);
    });
}

export const trial_expiry_notification = (number, name) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "trial_expiry_notification",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": "https://yogsaathi.com/price"
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("trial_expiry_notification success:", response.data);
    }).catch(error => {
        console.error("trial_expiry_notification error:", error.response?.data || error.message);
    });
}

export const session_schedule_notification = (number, name, title, speaker, date, link) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "session_schedule_notification",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": title
                            },
                            {
                                "type": "text",
                                "text": speaker
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("session_schedule_notification success:", response.data);
    }).catch(error => {
        console.error("session_schedule_notification error:", error.response?.data || error.message);
    });
}


export const orientation_program__new = (number, name, date, time, link) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "orientation_program__new",
                language: "en",
                components: [
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": time
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("orientation_program__new success:", response.data);
    }).catch(error => {
        console.error("orientation_program__new error:", error.response?.data || error.message);
    });
}


export const regularity_key_hindi = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "regularity_key_hindi",
                language: "en",
                components: []
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}


export const session_particulars = (number, name, date, time, link, topic, durationstart, durationend) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "session_particulars",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": time
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            },
                            {
                                "type": "text",
                                "text": durationstart
                            },
                            {
                                "type": "text",
                                "text": durationend
                            },
                            {
                                "type": "text",
                                "text": topic
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("session_particulars success:", response.data);
    }).catch(error => {
        console.error("session_particulars error:", error.response?.data || error.message);
    });
}

export const subscription_offer_ = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "subscription_offer_",
                language: "en",
                components: [
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("subscription_offer_ success:", response.data);
    }).catch(error => {
        console.error("subscription_offer_ error:", error.response?.data || error.message);
    });
}

export const template_session_20260627022218 = (number, name, topic, date, time, duration, instructor, link) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "template_session_20260627022218",
                language: "en_US",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": topic
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": time
                            },
                            {
                                "type": "text",
                                "text": duration
                            },
                            {
                                "type": "text",
                                "text": instructor
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    },
                    {
                        "type": "button",
                        "sub_type": "url",
                        "index": "1",
                        "parameters": [
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("template_session_20260627022218 success:", response.data);
    }).catch(error => {
        console.error("template_session_20260627022218 error:", error.response?.data || error.message);
    });
}

export const session_info = (number, name, topic, date, time, duration, instructor, link) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "session_info",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": topic
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": time
                            },
                            {
                                "type": "text",
                                "text": duration
                            },
                            {
                                "type": "text",
                                "text": instructor
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("session_info success:", response.data);
    }).catch(error => {
        console.error("session_info error:", error.response?.data || error.message);
    });
}

export const confirmation_regn = (number, name, date, time, link) => {
    const safeLink = link ? link.replace(/_/g, '%5F') : '';
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "confirmation_regn",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://chatmitra.s3.ap-south-1.amazonaws.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": date
                            },
                            {
                                "type": "text",
                                "text": time
                            },
                            {
                                "type": "text",
                                "text": safeLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("confirmation_regn success:", response.data);
    }).catch(error => {
        console.error("confirmation_regn error:", error.response?.data || error.message);
    });
}


export const onetoone_yoga_support = (number, name) => {
    axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "onetoone_yoga_support",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1785751511046.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}


export const yoga_session_info_f = (number, name) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_session_info_f",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-08-21%20at%2013.14.51_1787298324767.jpeg"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const yogsaathi_class_attendance_reminder = (number, name) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yogsaathi_class_attendance_reminder",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1785751511046.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name || "Yogi"
                            },
                            {
                                "type": "text",
                                "text": name || "Yogi"
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name || number
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log("yogsaathi_class_attendance_reminder success:", response.data);
    }).catch(error => {
        console.error("yogsaathi_class_attendance_reminder error:", error.response?.data || error.message);
        throw error;
    });
}

export const subscription_offer_day_english = (number, name, image, days) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "subscription_offer_day_english",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": image
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": days
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(`subscription_offer_day_english success for ${number}:`, response.data);
    }).catch(error => {
        console.error(`subscription_offer_day_english error for ${number}:`, error.response?.data || error.message);
    });
}

export const subscription_offer_day_hindi = (number, name, image, days) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "free_yoga_day_general_hindi",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": image
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": days
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(`subscription_offer_day_hindi success for ${number}:`, response.data);
    }).catch(error => {
        console.error(`subscription_offer_day_hindi error for ${number}:`, error.response?.data || error.message);
    });
}


export const ignore_template = (number, name) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "ignore_template",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": name
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    }).then(response => {
        console.log(`ignore_template success for ${number}:`, response.data);
    }).catch(error => {
        console.error(`ignore_template error for ${number}:`, error.response?.data || error.message);
    });
}


export const invoice_yogacare_trial_class = (number,name,invoiceLink) =>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "invoice_yogacare_trial_class",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": invoiceLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const invoice_yogacare_plan = (number,name,duration,invoiceLink)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "invoice_yogacare_plan",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": duration
                            },
                            {
                                "type": "text",
                                "text": invoiceLink
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const subscription_info_english=(number,name,date)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "subscription_info_english",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": date
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const subscription_info_hindi=(number,name,date)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "subscription_info_hindi",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": date
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const _free_trial_end =(number,name,expireDate)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "free_trial_end",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": expireDate
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const _free_trial_end_hindi=(number,name,expireDate)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "free_trail_end_hindi",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name 
                            },
                            {
                                "type": "text",
                                "text": expireDate
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const yoga_certificate =(number,name,certificate,totalAttendence,link)=>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_certificate",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": String(name || "Member")
                            },
                            {
                                "type": "text",
                                "text": String(certificate)
                            },
                            {
                                "type": "text",
                                "text": String(totalAttendence)
                            },
                            {
                                "type": "text",
                                "text": String(link)
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}


export const info_yoga_end_template1 = (number,name,expiryDate)=>{
    const safeName = String(name || "Yogi");
    const safeExpiry = String(expiryDate || "today");
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "info_yoga_end_template1",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": safeName
                            },
                            {
                                "type": "text",
                                "text": safeExpiry
                            },
                            {
                                "type": "text",
                                "text": safeName
                            },
                            {
                                "type": "text",
                                "text": safeExpiry
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: safeName
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}

export const yoga_end_template1_hindi = (number, arg2, arg3) => {
    // Supports:
    // - (number, expiryDate)
    // - (number, expiryDate, name)
    // - (number, name, expiryDate) [handles 3-arg callers automatically]
    let expiryDate = arg2;
    let customerName = arg3 || "User";

    if (arg3 && !/\d{2,4}/.test(arg2) && /\d{2,4}/.test(arg3)) {
        expiryDate = arg3;
        customerName = arg2;
    }

    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_end_template1_hindi",
                language: "hi",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": expiryDate
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: customerName || "User"
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}


export const yoga_end_info_english = (number,name,expiryDate) =>{
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        recipient_mobile_number: number,
        messages: [{
            kind: "template",
            template: {
                name: "yoga_end_info_english",
                language: "en",
                components: [
                    {
                        "type": "header",
                        "parameters": [
                            {
                                "type": "image",
                                "image": {
                                    "link": "https://cdn.chatmitra.com/images/1755668233917_logomain.png"
                                }
                            }
                        ]
                    },
                    {
                        "type": "body",
                        "parameters": [
                            {
                                "type": "text",
                                "text": name
                            },
                            {
                                "type": "text",
                                "text": expiryDate
                            }
                        ]
                    }
                ]
            }
        }],
        customer_name: name
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
}



export const free_trial_attnedance_remiinder_english = (number,name)=>{
    return (
        axios.post("https://backend.chatmitra.com/developer/api/send_message", {
            "recipient_mobile_number": number,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "free_trial_attnedance_remiinder_english",
                        "language": "en",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1774509874462.png"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
            }
        })
    )
}


export const free_trial_attnedance_remiinder_hindi = (number,name)=>{
    return(
        axios.post("https://backend.chatmitra.com/developer/api/send_message", {
            "recipient_mobile_number": number,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "free_trial_attnedance_remiinder_hindi",
                        "language": "en",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1774509874462.png"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
            }
        })
    )
}

export const trial_non_attendance_option_english= (number,name,link) =>{
    return(
        axios.post("https://backend.chatmitra.com/developer/api/send_message", {
            "recipient_mobile_number": number   ,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "trial_non_attendance_option_english",
                        "language": "en",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1774509874462.png"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    },
                                    {
                                        "type": "text",
                                        "text": link
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
            }
        })
    )
}


export const trial_non_attendance_option_hindi = (number,name,link)=>{
    return(
        axios.post("https://backend.chatmitra.com/developer/api/send_message", {
            "recipient_mobile_number": number,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "trial_non_attendance_option_hindi",
                        "language": "en",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/logo%20YogSaathi_1774509874462.png"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    },
                                    {
                                        "type": "text",
                                        "text": link
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
            }
        })
    )
}


const CHATMITRA_DEVELOPER_API_URL = "https://backend.chatmitra.com/developer/api/send_message";
const CHATMITRA_DEVELOPER_AUTH = "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e";

/**
 * Shared ChatMitra Developer API dispatcher.
 */
function postChatMitraMessage(payload) {
    return axios.post(CHATMITRA_DEVELOPER_API_URL, payload, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": CHATMITRA_DEVELOPER_AUTH
        }
    });
}

export const _14_days_free_yoga_2027 = (number, name) => {
    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "template",
                template: {
                    name: "14_days_free_yoga_2027",
                    language: "en",
                    components: [
                        {
                            type: "header",
                            parameters: [
                                {
                                    type: "image",
                                    image: {
                                        link: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-26%20at%2016.32.30_1798391161868.jpeg"
                                    }
                                }
                            ]
                        },
                        {
                            type: "body",
                            parameters: [
                                {
                                    type: "text",
                                    text: name
                                }
                            ]
                        }
                    ]
                }
            }
        ],
        customer_name: name
    });
};

const DEFAULT_TRIAL_2027_CHAT2_IMAGE = "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2000.15.33_1798391288748.jpeg";
const DEFAULT_TRIAL_2027_CHAT3_IMAGE = "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2000.24.52_1798391358517.jpeg";

/**
 * Resolves the cover photo URL for English or Hindi Trial 2027 follow-up chats.
 */
function getTrial2027CoverImage(language = "en", purpose = "accepted") {
    const isHindi = language === "hi";
    if (purpose === "share") {
        if (isHindi && process.env.CHATMITRA_TRIAL_2027_SHARE_IMAGE_HI?.trim()) {
            return process.env.CHATMITRA_TRIAL_2027_SHARE_IMAGE_HI.trim();
        }
        if (!isHindi && process.env.CHATMITRA_TRIAL_2027_SHARE_IMAGE?.trim()) {
            return process.env.CHATMITRA_TRIAL_2027_SHARE_IMAGE.trim();
        }
        return DEFAULT_TRIAL_2027_CHAT3_IMAGE;
    }
    if (isHindi) {
        return process.env.CHATMITRA_TRIAL_2027_COVER_IMAGE_HI?.trim() || DEFAULT_TRIAL_2027_CHAT2_IMAGE;
    }
    return process.env.CHATMITRA_TRIAL_2027_COVER_IMAGE?.trim() || DEFAULT_TRIAL_2027_CHAT2_IMAGE;
}

/**
 * Sends a plain text message inside the active 24-hour customer reply window.
 */
export const sendChatMitraRawText = (number, name, text) => {
    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "raw",
                payload: {
                    type: "text",
                    text: { body: text }
                }
            }
        ],
        customer_name: name
    });
};

/**
 * Sends a WhatsApp image message with caption inside the active 24-hour reply window.
 */
export const sendChatMitraImageWithCaption = (number, name, imageUrl, caption) => {
    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "raw",
                payload: {
                    type: "image",
                    image: {
                        link: imageUrl,
                        caption
                    }
                }
            }
        ],
        customer_name: name
    });
};

/**
 * Sends a WhatsApp interactive message with a Quick Reply button (title <= 20 chars)
 * and optional cover image header.
 */
export const sendChatMitraInteractiveButton = (
    number,
    name,
    bodyText,
    buttonId,
    buttonTitle,
    headerImageUrl = null
) => {
    const interactive = {
        type: "button",
        ...(headerImageUrl
            ? {
                header: {
                    type: "image",
                    image: { link: headerImageUrl }
                }
            }
            : {}),
        body: { text: bodyText },
        action: {
            buttons: [
                {
                    type: "reply",
                    reply: {
                        id: buttonId,
                        title: buttonTitle
                    }
                }
            ]
        }
    };

    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "raw",
                payload: {
                    type: "interactive",
                    interactive
                }
            }
        ],
        customer_name: name
    });
};

/**
 * Message 1: Sent immediately after user clicks Yes on 14_days_free_yoga_2027 (English or Hindi).
 * Includes a cover photo header and an Invite Friends quick-reply button.
 */
export const sendTrial2027AcceptedMessage = async ({
    number,
    name,
    startDateLong,
    startDateLongHindi,
    startDateDot,
    classJoinLink,
    language = "en",
    coverImageUrl,
}) => {
    const isHindi = language === "hi";
    const resolvedCover = coverImageUrl || getTrial2027CoverImage(language, "accepted");
    const customTemplate = isHindi
        ? process.env.CHATMITRA_TRIAL_CONFIRMED_TEMPLATE_HI?.trim()
        : process.env.CHATMITRA_TRIAL_CONFIRMED_TEMPLATE?.trim();

    if (customTemplate) {
        return postChatMitraMessage({
            recipient_mobile_number: number,
            messages: [
                {
                    kind: "template",
                    template: {
                        name: customTemplate,
                        language: isHindi ? "hi" : "en",
                        components: [
                            {
                                type: "header",
                                parameters: [
                                    {
                                        type: "image",
                                        image: { link: resolvedCover }
                                    }
                                ]
                            },
                            {
                                type: "body",
                                parameters: [
                                    { type: "text", text: name },
                                    { type: "text", text: classJoinLink }
                                ]
                            }
                        ]
                    }
                }
            ],
            customer_name: name
        });
    }

    const bodyText = isHindi
        ? [
            `प्रिय ${name},`,
            ``,
            `🙏 *YogSaathi के 14 दिनों के निःशुल्क योग ट्रायल को चुनने के लिए धन्यवाद!*`,
            `✨ योग के साथ करें *2027* का स्वागत!`,
            ``,
            `📅 *आपका निःशुल्क योग ${startDateLongHindi || startDateLong} से शुरू हो रहा है।*`,
            ``,
            `⏰ *कक्षाओं का समय (IST)*`,
            `🌅 सुबह: 5:00 / 6:00 / 7:00 / 8:30 बजे`,
            `🌆 शाम: 5:30 / 6:30 / 7:30 बजे`,
            ``,
            `🔗 *आपकी निःशुल्क योग कक्षा का लिंक:*`,
            `${classJoinLink}`,
            ``,
            `👉 दिनांक *${startDateDot}* से निर्धारित समय पर ऊपर दिए गए लिंक पर क्लिक करके अपनी सुविधानुसार किसी भी समय की कक्षा में शामिल हों।`,
            ``,
            `🎁 नववर्ष ऑफ़र देखने के लिए कृपया नीचे दिए गए बटन पर क्लिक करें।`,
            ``,
            `सादर,`,
            `*टीम योगसाथी*`,
        ].join("\n")
        : [
            `Dear ${name},`,
            ``,
            `🙏 *Thank you for choosing YogSaathi's 14 Days FREE Yoga Trial!*`,
            `✨ WELCOME *2027* WITH YOGA!`,
            ``,
            `📅 *Your Yoga starts on ${startDateLong}.*`,
            ``,
            `⏰ *Class Schedule (IST)*`,
            `🌅 Morning: 5:00 AM / 6:00 AM / 7:00 AM / 8:30 AM`,
            `🌆 Evening: 5:30 PM / 6:30 PM / 7:30 PM`,
            ``,
            `🔗 *Your FREE Yoga Class Link:*`,
            `${classJoinLink}`,
            ``,
            `👉 Join class (any time slot) by clicking the above link at the scheduled time, starting *${startDateDot}*.`,
            ``,
            `🎁 To see the offer for New Year, please click the button below:`,
            ``,
            `Warm Regards,`,
            `*Team YogSaathi*`,
        ].join("\n");

    const buttonId = isHindi ? "NEW_YEAR_OFFER_2027_HI" : "NEW_YEAR_OFFER_2027";
    // Meta enforces a strict 20-char limit on raw interactive quick-reply button titles
    const buttonTitle = isHindi ? "नववर्ष ऑफ़र" : "New Year Offer";

    try {
        return await sendChatMitraInteractiveButton(
            number,
            name,
            bodyText,
            buttonId,
            buttonTitle,
            resolvedCover
        );
    } catch (interactiveErr) {
        console.warn("[ChatMitra] Interactive image+button failed, falling back to text:", interactiveErr?.response?.data || interactiveErr.message);
        return sendChatMitraRawText(number, name, bodyText);
    }
};

const DEFAULT_TRIAL_2027_OFFER_IMAGE =
    "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.23.53_1798532309273.jpeg";
const DEFAULT_TRIAL_2027_PRICING_IMAGE =
    "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2020.54.07_1798559536983.jpeg";

/**
 * Message 2: Sent after user clicks "New Year Offer" / "नववर्ष ऑफ़र" (English or Hindi).
 * Confirms the 14-day trial + introduces the New Year Special offer with a Proceed button.
 */
export const sendTrial2027NewYearOfferMessage = async ({
    number,
    name,
    startDateDot = "04.01.2027",
    trialEndDateDot = "17.01.2027",
    plansUrl = "https://yogsaathi.com/price",
    language = "en",
    coverImageUrl,
}) => {
    const isHindi = language === "hi";
    const resolvedCover = coverImageUrl || (
        isHindi
            ? process.env.CHATMITRA_TRIAL_2027_OFFER_IMAGE_HI?.trim()
            : process.env.CHATMITRA_TRIAL_2027_OFFER_IMAGE?.trim()
    ) || DEFAULT_TRIAL_2027_OFFER_IMAGE;

    const bodyText = isHindi
        ? [
            `🎉 *बधाई हो! आपका 14 दिन का निःशुल्क योग ट्रायल कन्फ़र्म हो गया है!*`,
            ``,
            `📅 *शुरू होने की तारीख:* ${startDateDot}`,
            `💪 नियमित रूप से क्लास में शामिल हों और पूरे 14 दिनों का लाभ उठाएँ!`,
            ``,
            `🎊 *न्यू ईयर स्पेशल ऑफ़र*`,
            `💰 सब्सक्रिप्शन प्लान पर कैश डिस्काउंट`,
            `🧘‍♀️ *मुफ़्त योगा मैट*`,
            `⏳ ऑफ़र *${startDateDot}* तक मान्य`,
            ``,
            `✅ *अभी सब्सक्राइब करें, बाद में शुरू करें!*`,
            `*${trialEndDateDot}* के बाद की कोई भी तारीख चुनें, ताकि आपका पेड प्लान फ्री ट्रायल खत्म होने के बाद ही शुरू हो।`,
            ``,
            `🌐 प्लान देखें: ${plansUrl}`,
            `💬 कोई सवाल हो? बस यहीं रिप्लाई करें।`,
            ``,
            `*टीम योगसाथी* 🙏`,
            `_हर आसन में आपके साथ_`,
        ].join("\n")
        : [
            `🎉 *Congratulations! Your 14 Days FREE Yoga Trial is confirmed!*`,
            ``,
            `📅 *Starts:* ${startDateDot}`,
            `💪 Attend regularly and make all 14 days count!`,
            ``,
            `🎊 *NEW YEAR SPECIAL*`,
            `💰 Cash discounts on subscription plans`,
            `🧘‍♀️ *FREE Yoga Mat*`,
            `⏳ Offer valid till *${startDateDot}*`,
            ``,
            `✅ *Subscribe now, start later!*`,
            `Choose any start date after *${trialEndDateDot}*, so your paid plan begins only after your free trial ends.`,
            ``,
            `🌐 See plans: ${plansUrl}`,
            `💬 Questions? Just reply here.`,
            ``,
            `*Team YogSaathi* 🙏`,
            `_Together in Every Asana_`,
        ].join("\n");

    const buttonId = isHindi ? "NEW_YEAR_OFFER_PROCEED_2027_HI" : "NEW_YEAR_OFFER_PROCEED_2027";
    const buttonTitle = isHindi ? "जारी रखें" : "Proceed";

    try {
        return await sendChatMitraInteractiveButton(
            number,
            name,
            bodyText,
            buttonId,
            buttonTitle,
            resolvedCover
        );
    } catch (interactiveErr) {
        console.warn("[ChatMitra] New Year Offer interactive button failed, falling back to text:", interactiveErr?.response?.data || interactiveErr.message);
        return sendChatMitraRawText(number, name, bodyText);
    }
};

/**
 * Message 3: Sent after user clicks "Proceed" / "जारी रखें" (English or Hindi).
 * Sends the exclusive New Year special pricing breakdown with WELCOME2027 promo code and Subscribe URL CTA.
 */
export const sendTrial2027SpecialPricingMessage = async ({
    number,
    name,
    subscribeUrl = "https://yogsaathi.com/price",
    language = "en",
    coverImageUrl,
}) => {
    const isHindi = language === "hi";
    const resolvedCover = coverImageUrl || (
        isHindi
            ? process.env.CHATMITRA_TRIAL_2027_PRICING_IMAGE_HI?.trim()
            : process.env.CHATMITRA_TRIAL_2027_PRICING_IMAGE?.trim()
    ) || DEFAULT_TRIAL_2027_PRICING_IMAGE;

    const bodyText = isHindi
        ? [
            `🎉 *आपके लिए विशेष रियायती दरें*`,
            ``,
            `• *12 महीने:* ₹3,099 → *₹2,499* _(₹600 की बचत)_`,
            `  ✨ _यानी केवल ₹6.85 प्रतिदिन!_`,
            `• *6 महीने:* ₹2,499 → *₹1,999* _(₹500 की बचत)_`,
            `• *3 महीने:* ₹1,399 → *₹1,099* _(₹300 की बचत)_`,
            `• *1 महीना:* ₹499 → *₹399* _(₹100 की बचत)_`,
            ``,
            `🏷️ भुगतान करते समय प्रोमो कोड इस्तेमाल करें: *WELCOME2027*`,
            `🎁 🧘‍♀️ *12 महीने के प्लान के साथ योगा मैट बिल्कुल मुफ़्त!*`,
            ``,
            `⏳ *ऑफ़र 4 जनवरी 2027 को रात 11:59 बजे तक मान्य है।*`,
        ].join("\n")
        : [
            `🎉 *YOUR EXCLUSIVE SPECIAL PRICES*`,
            ``,
            `• *12 Months:* ₹3,099 → *₹2,499* _(Save ₹600)_`,
            `  ✨ _Just ₹6.85 per day!_`,
            `• *6 Months:* ₹2,499 → *₹1,999* _(Save ₹500)_`,
            `• *3 Months:* ₹1,399 → *₹1,099* _(Save ₹300)_`,
            `• *1 Month:* ₹499 → *₹399* _(Save ₹100)_`,
            ``,
            `🏷️ Use Promo Code: *WELCOME2027* at the time of payment.`,
            `🎁 🧘‍♀️ *Get Yoga Mat Free with 12 Months Plan.*`,
            ``,
            `⏳ *OFFER VALID TILL 4th JANUARY 2027, 11:59 PM.*`,
        ].join("\n");

    const ctaPayload = {
        type: "cta_url",
        ...(resolvedCover
            ? {
                header: {
                    type: "image",
                    image: { link: resolvedCover }
                }
            }
            : {}),
        body: { text: bodyText },
        action: {
            name: "cta_url",
            parameters: {
                display_text: isHindi ? "सब्सक्राइब करें" : "Subscribe",
                url: subscribeUrl
            }
        }
    };

    try {
        return await postChatMitraMessage({
            recipient_mobile_number: number,
            messages: [
                {
                    kind: "raw",
                    payload: {
                        type: "interactive",
                        interactive: ctaPayload
                    }
                }
            ],
            customer_name: name
        });
    } catch (ctaErr) {
        console.warn("[ChatMitra] Special pricing CTA failed, falling back to text:", ctaErr?.response?.data || ctaErr.message);
        return sendChatMitraRawText(number, name, `${bodyText}\n\n🔗 ${subscribeUrl}`);
    }
};

/**
 * Message 2: Sent after user clicks Invite Friends & Relatives (English or Hindi).
 * Sends a forwardable cover photo + referral registration caption in one WhatsApp message.
 */
export const sendTrial2027ReferralShareMessage = async ({
    number,
    name,
    startDateDot,
    referralRegisterLink,
    language = "en",
    coverImageUrl,
}) => {
    const resolvedCover = coverImageUrl || getTrial2027CoverImage(language, "share");
    const shareText = language === "hi"
        ? [
            `निःशुल्क योग से जुड़ने के लिए कृपया इस संदेश को अपने परिचितों एवं ग्रुप्स में फॉरवर्ड करें।`,
            ``,
            `🙏 मैंने ${startDateDot} से शुरू होने वाले YogSaathi के 14 दिनों के निःशुल्क योग ट्रायल में रजिस्ट्रेशन किया है।`,
            `आप भी क्यों नहीं जुड़ते?`,
            ``,
            `🧘 YogSaathi की विशेषताएँ:`,
            `✅ प्रतिदिन 7 लाइव योग कक्षाएँ (सुबह 5 बजे से शाम 7:30 बजे तक)`,
            `✅ हर दिन एक नया विषय`,
            `👩‍🏫 3 अनुभवी योग प्रशिक्षक`,
            `🎓 38 वर्षों के कॉर्पोरेट अनुभव वाले IIT स्नातक द्वारा स्थापित`,
            ``,
            `✨ आइए, योग के साथ 2027 का स्वागत करें!`,
            `👇 निःशुल्क योग के रजिस्ट्रेशन करने हेतु नीचे दिए गए लिंक पर क्लिक करें:`,
            `${referralRegisterLink}`,
        ].join("\n")
        : [
            `Pl forward this message to people/ groups to join free yoga`,
            ``,
            `🙏 I have joined YogSaathi's 14 Days FREE Yoga Trial starting from ${startDateDot}.`,
            `Why don't you join too?`,
            ``,
            `🧘 YogSaathi offers:`,
            `✅ 7 Live Yoga Classes daily (5 AM to 7:30 PM)`,
            `✅ A New Topic every day`,
            `👩‍🏫 3 Experienced Yoga Trainers`,
            `🎓 Founded by an IIT Graduate with 38 years of Corporate Experience`,
            ``,
            `✨ Let's welcome 2027 with Yoga!`,
            `👇 Click below to register for 14 Days FREE Yoga Trial:`,
            `${referralRegisterLink}`,
        ].join("\n");

    try {
        return await sendChatMitraImageWithCaption(number, name, resolvedCover, shareText);
    } catch (imgErr) {
        console.warn("[ChatMitra] Referral share image failed, falling back to text:", imgErr?.response?.data || imgErr.message);
        return sendChatMitraRawText(number, name, shareText);
    }
};


export const _14_days_free_yoga_2027_hindi = (number, name) => {
    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "template",
                template: {
                    name: "14_days_free_yoga_2027_hindi",
                    language: "hi",
                    components: [
                        {
                            type: "header",
                            parameters: [
                                {
                                    type: "image",
                                    image: {
                                        link: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-26%20at%2016.32.30_1798391161868.jpeg"
                                    }
                                }
                            ]
                        },
                        {
                            type: "body",
                            parameters: [
                                {
                                    type: "text",
                                    text: name
                                }
                            ]
                        }
                    ]
                }
            }
        ],
        customer_name: name
    });
};

export const yoga_wt_loss_info = (number,name) =>{
    return postChatMitraMessage({
        "recipient_mobile_number": number,
        "messages": [
            {
                "kind": "template",
                "template": {
                    "name": "yoga_wt_loss_info",
                    "language": "en",
                    "components": [
                        {
                            "type": "header",
                            "parameters": [
                                {
                                    "type": "image",
                                    "image": {
                                        "link": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2019.04.21_1798390130935.jpeg"
                                    }
                                }
                            ]
                        },
                        {
                            "type": "body",
                            "parameters": [
                                {
                                    "type": "text",
                                    "text": name
                                }
                            ]
                        }
                    ]
                }
            }
        ],
        "customer_name": name
    
    })
}


const WEIGHT_LOSS_POSTER_IMAGE = "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2019.28.02_1798390666909.jpeg";
const WEIGHT_LOSS_DETAILS_IMAGE = "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2019.04.21%20(1)_1798390482384.jpeg";

/**
 * Weight Loss Message 2: Sent when user clicks "View Details" / "अधिक जानकारी".
 */
export const sendWeightLossDetailsMessage = (number, name, language = "en") => {
    const isHindi = language === "hi";
    const bodyText = isHindi
        ? [
            `🌸 YogSaathi 🌸`,
            `*वज़न घटाने और फैट कम करने का विशेष कार्यक्रम*`,
            `*केवल महिलाओं के लिए*`,
            `वज़न घटाने की आपकी यात्रा में साथ देने वाला विशेष योग कार्यक्रम।`,
            ``,
            `*कार्यक्रम की विशेषताएँ*`,
            `🧘 1 महीना - 12 लाइव योग कक्षाएँ`,
            `      3 महीने - 36 लाइव योग कक्षाएँ`,
            `      6 महीने - 72 लाइव योग कक्षाएँ`,
            ``,
            `👭 8–12 महिलाओं के छोटे बैच`,
            `💻 Zoom पर लाइव`,
            `🤝 योग शिक्षक से सीधा संवाद`,
            `✨ विशेष योग प्रदर्शन*`,
            `🥗 डाइटीशियन वेबिनार*`,
            ``,
            `*हमारा तरीका*`,
            `योग अभ्यास + विशेषज्ञ मार्गदर्शन + निरंतरता`,
            `_*3 और 6 महीने के प्लान के साथ_`,
            ``,
            `कीमत की जानकारी के लिए नीचे टैप करें 👇`,
        ].join("\n")
        : [
            `🌸 YOGSAATHI 🌸`,
            `SPECIAL WEIGHT LOSS & FAT REDUCTION PROGRAM`,
            `*EXCLUSIVELY FOR WOMEN*`,
            `A focused yoga program to support your weight loss journey.`,
            ``,
            `*Program Highlights*`,
            ``,
            `🧘 1 Month (12 Live Classes)`,
            `     3 Months (36 Live Classes)`,
            `     6 Months (72 Live Classes)`,
            ``,
            `👭 Small batches of 8–12 women`,
            `💻 Live on Zoom`,
            `🤝 Direct interaction with your Yoga Teacher`,
            ``,
            `*Add-on Benefits of 3 & 6 Months Plans:*`,
            `✨ Special yoga demonstrations`,
            `🥗 Dietician webinars`,
            ``,
            `*Our Approach*`,
            `Yoga Practice + Expert Guidance + Consistency`,
            ``,
            `Tap below to see the price details 👇`,
        ].join("\n");

    return sendChatMitraInteractiveButton(
        number,
        name,
        bodyText,
        isHindi ? "WEIGHT_LOSS_VIEW_PRICE_HI" : "WEIGHT_LOSS_VIEW_PRICE",
        isHindi ? "कीमत देखें" : "View Price Details",
        WEIGHT_LOSS_DETAILS_IMAGE
    );
};

/**
 * Weight Loss Message 3: Sent when user clicks "View Price Details" / "कीमत देखें".
 */
export const sendWeightLossPricingMessage = (number, name, language = "en") => {
    const isHindi = language === "hi";
    const bodyText = isHindi
        ? [
            `🌸 YogSaathi 🌸`,
            `*वज़न घटाने और फैट कम करने का विशेष कार्यक्रम*`,
            `*केवल महिलाओं के लिए*`,
            ``,
            `*अपना प्लान चुनें* 🌸`,
            ``,
            `*मासिक: ₹1,500*`,
            `12 कक्षाएँ`,
            ``,
            `⭐ *तिमाही: ₹4,200* (₹300 की बचत)`,
            `36 कक्षाएँ + 1 डाइटीशियन सत्र + 1 योग प्रदर्शन`,
            ``,
            `⭐ *छमाही: ₹8,000* (₹1,000 की बचत)`,
            `72 कक्षाएँ + 2 डाइटीशियन सत्र + 2 योग प्रदर्शन`,
            ``,
            `- 6 महीने के प्लान के साथ 1 योगा मैट मुफ़्त`,
            `(ऑफ़र 04.01.2027 तक मान्य)`,
            ``,
            `डाइटीशियन सत्र सामूहिक वेबिनार हैं। व्यक्तिगत डाइट प्लान शामिल नहीं है।`,
        ].join("\n")
        : [
            `🌸 YOGSAATHI 🌸`,
            `SPECIAL WEIGHT LOSS & FAT REDUCTION PROGRAM`,
            `*EXCLUSIVELY FOR WOMEN*`,
            ``,
            `*Choose Your Plan* 🌸`,
            ``,
            `*Monthly: ₹1,500*`,
            `12 classes`,
            ``,
            `⭐ *Quarterly: ₹4,200* (Save ₹300)`,
            `36 classes + 1 dietician session + 1 yoga demo`,
            ``,
            `⭐ *Half-Yearly: ₹8,000* (Save ₹1,000)`,
            `72 classes + 2 dietician sessions + 2 yoga demos`,
            ``,
            `🎁 Get a Free Yoga Mat with Half-Yearly Plan (Valid till 04.01.27)`,
            ``,
            `_Dietician sessions are group webinars. Individual diet plans are not included._`,
            ``,
            `👇 Tap *Join Now* to reserve your seat.`,
        ].join("\n");

    return postChatMitraMessage({
        recipient_mobile_number: number,
        messages: [
            {
                kind: "raw",
                payload: {
                    type: "interactive",
                    interactive: {
                        type: "cta_url",
                        header: {
                            type: "image",
                            image: { link: WEIGHT_LOSS_POSTER_IMAGE }
                        },
                        body: { text: bodyText },
                        action: {
                            name: "cta_url",
                            parameters: {
                                display_text: isHindi ? "अभी जुड़ें" : "Join Now",
                                url: "https://yogsaathi.com/yogacare/small-groups"
                            }
                        }
                    }
                }
            }
        ],
        customer_name: name
    });
};


export const yoga_wt_loss_info_hindi = (number,name)=>{
    return postChatMitraMessage(
        {
            "recipient_mobile_number": number,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "yoga_wt_loss_info_hindi",
                        "language": "hi",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-27%20at%2019.04.21_1798390130935.jpeg"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        
    })
}

export const new_year_offer_free_active_subscribers = (number, name) => {
    return axios.post("https://backend.chatmitra.com/developer/api/send_message", {
        "recipient_mobile_number": number,
        "messages": [
            {
                "kind": "template",
                "template": {
                    "name": "new_year_offer_free_active_subscribers",
                    "language": "en",
                    "components": [
                        {
                            "type": "header",
                            "parameters": [
                                {
                                    "type": "image",
                                    "image": {
                                        "link": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-29%20at%2012.16.12_1798531987062.jpeg"
                                    }
                                }
                            ]
                        },
                        {
                            "type": "body",
                            "parameters": [
                                {
                                    "type": "text",
                                    "text": name 
                                },
                                {
                                    "type": "text",
                                    "text": "https://yogsaathi.com/price"
                                }
                            ]
                        }
                    ]
                }
            }
        ],
        "customer_name": "YOUR_CUSTOMER_NAME"
    }, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
        }
    })
};

export const yoga_info_1_hindi =(number,name)=>{
    return(
        axios.post("https://backend.chatmitra.com/developer/api/send_message", {
            "recipient_mobile_number": number,
            "messages": [
                {
                    "kind": "template",
                    "template": {
                        "name": "yoga_info_1_hindi",
                        "language": "en",
                        "components": [
                            {
                                "type": "header",
                                "parameters": [
                                    {
                                        "type": "image",
                                        "image": {
                                            "link": "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-12-26%20at%2016.32.30_1798391161868.jpeg"
                                        }
                                    }
                                ]
                            },
                            {
                                "type": "body",
                                "parameters": [
                                    {
                                        "type": "text",
                                        "text": name
                                    }
                                ]
                            }
                        ]
                    }
                }
            ],
            "customer_name": name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer 15fa2ce18fcc924d167aa3c40d0e4730:402cb6d73f369a822d288b5494fbd374868d0f640c9ce9ee8c0ac822091b9f5bcc5bff29f1522fac7c54dbeebdf1a1a244177b891d5a36262ccea99c3f89bfd231cfefa1182ffdd8534165190c937195234b4e211b7c81bf14401dd8d5bfa0d16abf9cf6fb4bb3ba3706a5d777152b6032705b0e992e6bc1d9f0bd7857e7d34ad25a81d3dd4f1a633fa8c4abaadab23f9b2308dce696731a2af52c539080b79f397a7379732662f262c0e7088faf4c3d0e29c73e648c1e17945c2e6a0383c15e"
            }
        })
    )
}