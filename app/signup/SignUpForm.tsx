"use client";
import { useRegisterUserMutation } from "@/redux/features/AuthAPI";
import { registrationValidationSchema } from "@/utils/formikValidations";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function SignUpForm() {
  const router = useRouter();
  const initialValues = {
    full_name: "",
    user_name: "",
    email: "",
    password: "",
    confirm_password: "",
    profile_picture: "",
  };

  const [registerUser, { isLoading }] = useRegisterUserMutation();

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    errors,
    touched,
    setFieldValue,
    setFieldTouched,
  } = useFormik({
    initialValues: initialValues,
    // validationSchema: registrationValidationSchema,
    onSubmit: async (values) => {
      console.log("values : ", values);
      const formData = new FormData();
      formData.append("full_name", values?.full_name);
      formData.append("user_name", values?.user_name);
      formData.append("email", values?.email);
      formData.append("password", values?.password);
      formData.append("confirm_password", values?.confirm_password);
      formData.append("profile_picture", values?.profile_picture);
      try {
        const resp = await registerUser(formData).unwrap();
        toast.success("Registration successful");
        router.push("/login");
      } catch (err) {
        console.log("err : ", err);
      }
    },
  });
  return (
    <>
      <div className="my-20 py-14 text-center px-6">
        <div className="max-w-xl mx-auto">
          <div className="bg-[#242424] p-6 rounded-xl border border-transparent hover:border-white transition-all duration-300">
            <p className="text-center text-3xl font-semibold text-white mb-2 underline">
              Sign Up
            </p>

            <form className=" text-center" onSubmit={handleSubmit}>
              <div className="mt-2">
                <Input
                  label="Full Name"
                  type="text"
                  name="full_name"
                  value={values?.full_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.full_name && touched?.full_name && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.full_name}
                  </p>
                )}
              </div>

              <div className="mt-2">
                <Input
                  label="User Name"
                  type="text"
                  name="user_name"
                  value={values?.user_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.user_name && touched?.user_name && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.user_name}
                  </p>
                )}
              </div>

              <div className="mt-2">
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={values?.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.email && touched?.email && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.email}
                  </p>
                )}
              </div>

              <div className="mt-2">
                <Input
                  label="Profile Picture"
                  type="file"
                  name="profile_picture"
                  accept="image/*"
                  value={values?.profile_picture}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.email && touched?.email && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.email}
                  </p>
                )}
              </div>

              <div className="mt-2">
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={values?.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.password && touched?.password && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.password}
                  </p>
                )}
              </div>

              <div className="mt-2">
                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirm_password"
                  value={values?.confirm_password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {errors?.confirm_password && touched?.confirm_password && (
                  <p className="text-red-500 text-sm text-start">
                    {errors?.confirm_password}
                  </p>
                )}
              </div>
              <div className="mt-4">
                <Button type="submit">Register</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
